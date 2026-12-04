import { resolve } from 'node:path';

import { expect, type Locator, type Page } from '@playwright/test';

import { ComponentsPage, test } from '../../../config/playwright/setup';

import type { MotionMode } from './motionprovider.types';

type MotionProviderElement = HTMLElement & { motion: MotionMode };

type SetupOptions = {
  componentsPage: ComponentsPage;
  motion?: string;
};

// The consumer follows the contract documented for components below the provider.
// Literal values are used so the test does not depend on the motion token stylesheets.
const CONSUMER_STYLES = `
  <style>
    .consumer {
      transition: var(--mdc-motion-reduced-transition, background-color 200ms linear);
      transition-delay: calc(200ms * var(--mdc-motion-scale, 1));
    }
  </style>
`;

const MOTION_ENABLED = { transitionProperty: 'background-color', transitionDelay: '0.2s' };
const MOTION_DISABLED = { transitionProperty: 'none', transitionDelay: '0s' };

const SCOPE_CLASSES = ['mds-animation', 'mds-motion'];

const setup = async ({ componentsPage, motion }: SetupOptions) => {
  await componentsPage.mount({
    html: `
      ${CONSUMER_STYLES}
      <mdc-motionprovider id="local"${motion ? ` motion="${motion}"` : ''}>
        <div class="consumer" id="consumer">Consumer</div>
        <mdc-button id="motion-child">Button</mdc-button>
      </mdc-motionprovider>
    `,
  });

  const provider = componentsPage.page.locator('mdc-motionprovider#local');
  await provider.waitFor();

  return { provider, consumer: componentsPage.page.locator('#consumer') };
};

const getConsumerStyles = (consumer: Locator) =>
  consumer.evaluate(element => {
    const { transitionProperty, transitionDelay } = getComputedStyle(element);
    return { transitionProperty, transitionDelay };
  });

const expectConsumer = async (consumer: Locator, expected: typeof MOTION_ENABLED) => {
  await expect.poll(() => getConsumerStyles(consumer)).toStrictEqual(expected);
};

const getMotion = (provider: Locator) => provider.evaluate(element => (element as MotionProviderElement).motion);

const setMotion = async (provider: Locator, motion: string) => {
  await provider.evaluate((element, value) => element.setAttribute('motion', value), motion);
};

const emulateSystemMotion = (page: Page, preference: 'reduce' | 'no-preference') =>
  page.emulateMedia({ reducedMotion: preference });

const loadMotionTokens = (page: Page) =>
  Promise.all(
    ['complete', 'animation'].map(name =>
      page.addStyleTag({
        path: resolve(__dirname, `../../../../assets/tokens/dist/css/motion/${name}.css`),
      }),
    ),
  );

const getBorderAndShadowTransitions = (element: Locator) =>
  element.evaluate(target =>
    target
      .getAnimations()
      .filter(
        (animation): animation is CSSTransition =>
          animation instanceof CSSTransition &&
          ['border-top-color', 'box-shadow'].includes(animation.transitionProperty),
      )
      .map(animation => ({
        property: animation.transitionProperty,
        duration: animation.effect?.getTiming().duration,
      }))
      .sort((a, b) => a.property.localeCompare(b.property)),
  );

const finishElementTransitions = (element: Locator) =>
  element.evaluate(target => target.getAnimations().forEach(animation => animation.finish()));

test.describe('mdc-motionprovider', () => {
  test.describe('component transitions', () => {
    (
      [
        { motion: 'full', reducedMotion: 'reduce', enabled: true },
        { motion: 'off', reducedMotion: 'no-preference', enabled: false },
        { motion: 'system', reducedMotion: 'no-preference', enabled: true },
        { motion: 'system', reducedMotion: 'reduce', enabled: false },
        { motion: 'invalid', reducedMotion: 'no-preference', enabled: false },
        { motion: null, reducedMotion: 'no-preference', enabled: false },
      ] as const
    ).forEach(({ motion, reducedMotion, enabled }) => {
      [
        {
          name: 'button host',
          markup: '<mdc-button id="focus-target">Focus me</mdc-button>',
          focusSelector: '#focus-target',
          ringSelector: '#focus-target',
        },
        {
          name: 'input container',
          markup: '<mdc-input id="focus-target" label="Name"></mdc-input>',
          focusSelector: '#focus-target input',
          ringSelector: '#focus-target [part="input-container"]',
        },
        {
          name: 'radio indicator',
          markup: '<mdc-radio id="focus-target" label="Choice"></mdc-radio>',
          focusSelector: '#focus-target',
          ringSelector: '#focus-target [part="radio-indicator"]',
        },
        {
          name: 'radio custom indicator host',
          markup: '<mdc-radio id="focus-target" label="Choice"><span slot="indicator">Custom</span></mdc-radio>',
          focusSelector: '#focus-target',
          ringSelector: '#focus-target',
        },
        {
          name: 'filter chip host',
          markup: '<mdc-filterchip id="focus-target" label="Filter"></mdc-filterchip>',
          focusSelector: '#focus-target',
          ringSelector: '#focus-target',
        },
      ].forEach(({ name, markup, focusSelector, ringSelector }) => {
        test(`runs shared focus motion=${enabled} on ${name} with provider=${motion} and preference=${reducedMotion}`, async ({
          componentsPage,
        }) => {
          const { page } = componentsPage;
          await emulateSystemMotion(page, reducedMotion);
          const content = `
            <div class="mds-motion mds-animation">
              <button id="before" type="button">Before</button>
              ${markup}
            </div>
          `;
          await componentsPage.mount({
            html: motion ? `<mdc-motionprovider motion="${motion}">${content}</mdc-motionprovider>` : content,
          });
          await loadMotionTokens(page);
          await page.addStyleTag({
            content: `.mds-animation {
              --mds-transition-box-shadow-entrance: box-shadow 2s cubic-bezier(0, 0, 0.2, 1);
              --mds-transition-box-shadow-exit: box-shadow 1s cubic-bezier(0.5, 0, 1, 1);
            }`,
          });

          const focusTarget = page.locator(focusSelector);
          const ring = page.locator(ringSelector);
          const shadowTransitions = () =>
            ring.evaluate(element =>
              element
                .getAnimations()
                .filter(
                  animation => animation instanceof CSSTransition && animation.transitionProperty === 'box-shadow',
                )
                .map(animation => ({
                  duration: animation.effect?.getTiming().duration,
                  easing: animation.effect?.getTiming().easing,
                })),
            );
          const finishTransitions = () =>
            ring.evaluate(element => element.getAnimations().forEach(animation => animation.finish()));

          await page.keyboard.press('Tab');
          await expect(page.locator('#before')).toBeFocused();
          await expect(ring).toHaveCSS('box-shadow', 'none');
          await expect.poll(shadowTransitions).toStrictEqual([]);

          await focusTarget.focus();
          await expect(focusTarget).toBeFocused();
          await expect
            .poll(shadowTransitions)
            .toStrictEqual(enabled ? [{ duration: 2_000, easing: 'cubic-bezier(0, 0, 0.2, 1)' }] : []);
          await finishTransitions();
          await expect(ring).not.toHaveCSS('box-shadow', 'none');

          await page.locator('#before').focus();
          await expect(focusTarget).not.toBeFocused();
          await expect
            .poll(shadowTransitions)
            .toStrictEqual(enabled ? [{ duration: 1_000, easing: 'cubic-bezier(0.5, 0, 1, 1)' }] : []);
          await finishTransitions();
          await expect(ring).toHaveCSS('box-shadow', 'none');

          if (enabled) {
            await focusTarget.focus();
            await expect
              .poll(shadowTransitions)
              .toStrictEqual([{ duration: 2_000, easing: 'cubic-bezier(0, 0, 0.2, 1)' }]);
            await setMotion(page.locator('mdc-motionprovider'), 'off');
            await expect.poll(shadowTransitions).toStrictEqual([]);
            await expect(ring).not.toHaveCSS('box-shadow', 'none');
            await page.locator('#before').focus();
            await expect.poll(shadowTransitions).toStrictEqual([]);
            await expect(ring).toHaveCSS('box-shadow', 'none');
          }
        });
      });

      test(`runs textarea border motion=${enabled} with provider=${motion} and preference=${reducedMotion}`, async ({
        componentsPage,
      }) => {
        const { page } = componentsPage;
        await emulateSystemMotion(page, reducedMotion);
        const content = `
          <div class="mds-motion mds-animation">
            <button id="before" type="button">Before</button>
            <mdc-textarea id="focus-target" label="Description"
              style="--mds-color-theme-outline-input-normal: rgb(0, 0, 0);
                     --mds-color-theme-outline-input-active: rgb(255, 0, 0)">
            </mdc-textarea>
          </div>
        `;
        await componentsPage.mount({
          html: motion ? `<mdc-motionprovider motion="${motion}">${content}</mdc-motionprovider>` : content,
        });
        await loadMotionTokens(page);
        await page.addStyleTag({
          content: `.mds-animation {
            --mds-transition-border-entrance: border-color 5s cubic-bezier(0, 0, 0.2, 1);
            --mds-transition-border-exit: border-color 4s cubic-bezier(0.5, 0, 1, 1);
            --mds-transition-box-shadow-entrance: box-shadow 5s cubic-bezier(0, 0, 0.2, 1);
            --mds-transition-box-shadow-exit: box-shadow 4s cubic-bezier(0.5, 0, 1, 1);
          }`,
        });

        const focusTarget = page.locator('#focus-target textarea');
        const container = page.locator('#focus-target [part="textarea-container"]');
        const transitions = () => getBorderAndShadowTransitions(container);
        const entranceBorder = { property: 'border-top-color', duration: 5_000 };
        const entranceShadow = { property: 'box-shadow', duration: 5_000 };
        const exitBorder = { property: 'border-top-color', duration: 4_000 };
        const exitShadow = { property: 'box-shadow', duration: 4_000 };

        await page.locator('#before').focus();
        await expect(container).toHaveCSS('border-top-color', 'rgb(0, 0, 0)');
        await expect(container).toHaveCSS('box-shadow', 'none');
        await expect.poll(transitions).toStrictEqual([]);

        await focusTarget.focus();
        await expect(focusTarget).toBeFocused();
        await expect.poll(transitions).toStrictEqual(enabled ? [entranceBorder, entranceShadow] : []);
        if (enabled) {
          await expect(container).toHaveCSS(
            'transition-timing-function',
            'cubic-bezier(0, 0, 0.2, 1), cubic-bezier(0, 0, 0.2, 1)',
          );
        }
        await finishElementTransitions(container);
        await expect(container).toHaveCSS('border-top-color', 'rgb(255, 0, 0)');
        await expect(container).not.toHaveCSS('box-shadow', 'none');

        await page.locator('#before').focus();
        await expect(focusTarget).not.toBeFocused();
        await expect.poll(transitions).toStrictEqual(enabled ? [exitBorder, exitShadow] : []);
        if (enabled) {
          await expect(container).toHaveCSS(
            'transition-timing-function',
            'cubic-bezier(0.5, 0, 1, 1), cubic-bezier(0.5, 0, 1, 1)',
          );
        }
        await finishElementTransitions(container);
        await expect(container).toHaveCSS('border-top-color', 'rgb(0, 0, 0)');
        await expect(container).toHaveCSS('box-shadow', 'none');

        await container.hover({ position: { x: 20, y: 3 } });
        await page.mouse.down();
        try {
          await expect.poll(() => container.evaluate(element => element.matches(':active'))).toBe(true);
          await expect(focusTarget).not.toBeFocused();
          await expect.poll(transitions).toStrictEqual(enabled ? [entranceBorder] : []);
          await finishElementTransitions(container);
          await expect(container).toHaveCSS('border-top-color', 'rgb(255, 0, 0)');
        } finally {
          await page.mouse.up();
        }
        await expect.poll(transitions).toStrictEqual(enabled ? [exitBorder] : []);
        await finishElementTransitions(container);
        await expect(container).toHaveCSS('border-top-color', 'rgb(0, 0, 0)');

        if (enabled) {
          await focusTarget.focus();
          await expect.poll(transitions).toStrictEqual([entranceBorder, entranceShadow]);
          await setMotion(page.locator('mdc-motionprovider'), 'off');
          await expect.poll(transitions).toStrictEqual([]);
          await expect(container).toHaveCSS('border-top-color', 'rgb(255, 0, 0)');
          await expect(container).not.toHaveCSS('box-shadow', 'none');
          await page.locator('#before').focus();
          await expect.poll(transitions).toStrictEqual([]);
          await expect(container).toHaveCSS('border-top-color', 'rgb(0, 0, 0)');
          await expect(container).toHaveCSS('box-shadow', 'none');
        }
      });

      test(`runs hover motion=${enabled} with provider=${motion} and preference=${reducedMotion}`, async ({
        componentsPage,
      }) => {
        const { page } = componentsPage;
        await emulateSystemMotion(page, reducedMotion);
        const buttonMarkup = `
          <div class="mds-motion mds-animation">
            <mdc-button id="token-button" variant="secondary">Hover me</mdc-button>
          </div>
        `;
        await componentsPage.mount({
          html: motion ? `<mdc-motionprovider motion="${motion}">${buttonMarkup}</mdc-motionprovider>` : buttonMarkup,
        });
        await loadMotionTokens(page);
        await page.addStyleTag({
          content: '.mds-animation { --mds-transition-background-color: background-color 2s linear; }',
        });

        const button = page.locator('#token-button');
        const initialColor = await button.evaluate(element => getComputedStyle(element).backgroundColor);
        await button.hover();

        await expect
          .poll(() =>
            button.evaluate(element =>
              element
                .getAnimations()
                .filter(
                  animation =>
                    animation instanceof CSSTransition && animation.transitionProperty === 'background-color',
                )
                .map(animation => animation.effect?.getTiming().duration),
            ),
          )
          .toStrictEqual(enabled ? [2_000] : []);

        if (enabled) {
          await setMotion(page.locator('mdc-motionprovider'), 'off');
          await expect.poll(() => button.evaluate(element => element.getAnimations().length)).toBe(0);
        }
        expect(await button.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(initialColor);
      });
    });

    test('preserves the textarea validation border while its focus ring animates', async ({ componentsPage }) => {
      const { page } = componentsPage;
      await componentsPage.mount({
        html: `
          <mdc-motionprovider motion="full">
            <div class="mds-motion mds-animation">
              <button id="before" type="button">Before</button>
              <mdc-textarea id="focus-target" label="Description" help-text="Invalid" help-text-type="error"
                style="--mds-color-theme-text-error-normal: rgb(0, 0, 255);
                       --mds-color-theme-outline-input-active: rgb(255, 0, 0)">
              </mdc-textarea>
            </div>
          </mdc-motionprovider>
        `,
      });
      await loadMotionTokens(page);
      await page.addStyleTag({
        content: `.mds-animation {
          --mds-transition-box-shadow-entrance: box-shadow 5s linear;
          --mds-transition-box-shadow-exit: box-shadow 4s linear;
        }`,
      });

      const focusTarget = page.locator('#focus-target textarea');
      const container = page.locator('#focus-target [part="textarea-container"]');
      const transitions = () => getBorderAndShadowTransitions(container);
      await page.locator('#before').focus();
      await expect(container).toHaveCSS('border-top-color', 'rgb(0, 0, 255)');

      await focusTarget.focus();
      await expect.poll(transitions).toStrictEqual([{ property: 'box-shadow', duration: 5_000 }]);
      await expect(container).toHaveCSS('border-top-color', 'rgb(0, 0, 255)');
      await finishElementTransitions(container);
      await expect(container).not.toHaveCSS('box-shadow', 'none');

      await page.locator('#before').focus();
      await expect.poll(transitions).toStrictEqual([{ property: 'box-shadow', duration: 4_000 }]);
      await expect(container).toHaveCSS('border-top-color', 'rgb(0, 0, 255)');
      await finishElementTransitions(container);
      await expect(container).toHaveCSS('box-shadow', 'none');
    });

    test('preserves existing progress motion outside a provider even with motion tokens loaded', async ({
      componentsPage,
    }) => {
      const { page } = componentsPage;
      await componentsPage.mount({
        html: `
          <div class="mds-motion mds-animation" style="width: 400px">
            <mdc-progressbar value="25" data-aria-label="Progress"></mdc-progressbar>
          </div>
        `,
      });
      await loadMotionTokens(page);
      const progress = page.locator('mdc-progressbar');
      const bar = progress.locator('[part~="progress-bar"]');

      await expect(bar).toHaveCSS('width', '100px');
      await progress.evaluate(element => element.setAttribute('value', '75'));
      await expect
        .poll(() =>
          bar.evaluate(element =>
            element
              .getAnimations()
              .filter(animation => animation instanceof CSSTransition && animation.transitionProperty === 'width')
              .map(animation => animation.effect?.getTiming().duration),
          ),
        )
        .toStrictEqual([300]);
      await expect.poll(() => bar.evaluate(element => element.getAnimations().length)).toBe(0);
    });

    ['off', 'full'].forEach(motion => {
      test(`keeps hidden toast details out of keyboard navigation with motion=${motion}`, async ({
        componentsPage,
      }) => {
        const { page } = componentsPage;
        await componentsPage.mount({
          html: `
            <mdc-motionprovider motion="${motion}">
              <mdc-toast
                header-text="Saved"
                show-more-text="Show details"
                show-less-text="Hide details"
                close-button-aria-label="Close"
              >
                <button slot="toast-body-detailed" type="button">Inside details</button>
              </mdc-toast>
              <button id="after-toast" type="button">After toast</button>
            </mdc-motionprovider>
          `,
        });
        await loadMotionTokens(page);
        const toast = page.locator('mdc-toast');
        const toggle = toast.locator('[part="footer-button-toggle"]');
        const detailButton = toast.getByRole('button', { name: 'Inside details', includeHidden: true });

        await expect(detailButton).toBeHidden();
        await toggle.click();
        await expect(detailButton).toBeVisible();
        await toggle.click();
        await page.keyboard.press('Tab');
        await expect(page.locator('#after-toast')).toBeFocused();
        await expect(detailButton).toBeHidden();
      });

      test(`keeps collapsed accordion content out of keyboard navigation with motion=${motion}`, async ({
        componentsPage,
      }) => {
        const { page } = componentsPage;
        await componentsPage.mount({
          html: `
            <mdc-motionprovider motion="${motion}">
              <mdc-accordionbutton header-text="Details">
                <button type="button">Inside details</button>
              </mdc-accordionbutton>
              <button id="after-accordion" type="button">After details</button>
            </mdc-motionprovider>
          `,
        });
        await loadMotionTokens(page);
        const accordion = page.locator('mdc-accordionbutton');
        const header = accordion.locator('[part="header-section"]');
        const body = accordion.locator('[part="body-section"]');

        await expect(body).toBeHidden();
        await header.click();
        await expect(body).toBeVisible();

        await header.click();
        await expect(accordion.getByRole('region')).toHaveCount(0);
        await page.keyboard.press('Tab');
        await expect(page.locator('#after-accordion')).toBeFocused();
        await expect(body).toBeHidden();
      });
    });
  });

  test('defaults to motion="off" and disables motion for its children', async ({ componentsPage }) => {
    const { provider, consumer } = await setup({ componentsPage });

    expect(await getMotion(provider)).toBe('off');
    await expectConsumer(consumer, MOTION_DISABLED);
  });

  test.describe('scope classes', () => {
    [undefined, 'off', 'full', 'system'].forEach(motion => {
      test(`only adds the existing motion token classes for motion="${motion}"`, async ({ componentsPage }) => {
        const { provider } = await setup({ componentsPage, motion });

        await expect
          .poll(() => provider.evaluate(element => Array.from(element.classList).sort()))
          .toStrictEqual(SCOPE_CLASSES);
      });
    });
  });

  test.describe('motion attribute', () => {
    test('motion="off" disables motion regardless of the operating system preference', async ({ componentsPage }) => {
      await emulateSystemMotion(componentsPage.page, 'no-preference');
      const { provider, consumer } = await setup({ componentsPage, motion: 'off' });

      await expect(provider).toHaveAttribute('motion', 'off');
      await expectConsumer(consumer, MOTION_DISABLED);
    });

    test('motion="full" enables motion regardless of the operating system preference', async ({ componentsPage }) => {
      await emulateSystemMotion(componentsPage.page, 'reduce');
      const { provider, consumer } = await setup({ componentsPage, motion: 'full' });

      await expect(provider).toHaveAttribute('motion', 'full');
      await expectConsumer(consumer, MOTION_ENABLED);
    });

    test('motion="system" enables motion when the operating system has no preference', async ({ componentsPage }) => {
      await emulateSystemMotion(componentsPage.page, 'no-preference');
      const { consumer } = await setup({ componentsPage, motion: 'system' });

      await expectConsumer(consumer, MOTION_ENABLED);
    });

    test('motion="system" disables motion when the operating system prefers reduced motion', async ({
      componentsPage,
    }) => {
      await emulateSystemMotion(componentsPage.page, 'reduce');
      const { consumer } = await setup({ componentsPage, motion: 'system' });

      await expectConsumer(consumer, MOTION_DISABLED);
    });

    test('motion="system" follows operating system preference changes while mounted', async ({ componentsPage }) => {
      await emulateSystemMotion(componentsPage.page, 'no-preference');
      const { consumer } = await setup({ componentsPage, motion: 'system' });
      await expectConsumer(consumer, MOTION_ENABLED);

      await emulateSystemMotion(componentsPage.page, 'reduce');
      await expectConsumer(consumer, MOTION_DISABLED);

      await emulateSystemMotion(componentsPage.page, 'no-preference');
      await expectConsumer(consumer, MOTION_ENABLED);
    });

    test('updates the signal when the attribute changes', async ({ componentsPage }) => {
      const { provider, consumer } = await setup({ componentsPage, motion: 'full' });
      await expectConsumer(consumer, MOTION_ENABLED);

      await setMotion(provider, 'off');
      await expectConsumer(consumer, MOTION_DISABLED);

      await setMotion(provider, 'full');
      await expectConsumer(consumer, MOTION_ENABLED);
    });

    test('updates the signal and reflects the attribute when the property changes', async ({ componentsPage }) => {
      const { provider, consumer } = await setup({ componentsPage });
      await expectConsumer(consumer, MOTION_DISABLED);

      await provider.evaluate(element => {
        const target = element as MotionProviderElement;
        target.motion = 'full';
      });

      await expect(provider).toHaveAttribute('motion', 'full');
      await expectConsumer(consumer, MOTION_ENABLED);
    });

    test('falls back to motion="off" for an invalid initial value', async ({ componentsPage }) => {
      await emulateSystemMotion(componentsPage.page, 'no-preference');
      const { provider, consumer } = await setup({ componentsPage, motion: 'invalid' });

      expect(await getMotion(provider)).toBe('off');
      await expectConsumer(consumer, MOTION_DISABLED);
    });

    test('falls back to motion="off" when the value becomes invalid', async ({ componentsPage }) => {
      const { provider, consumer } = await setup({ componentsPage, motion: 'full' });
      await expectConsumer(consumer, MOTION_ENABLED);

      await setMotion(provider, 'invalid');

      await expect.poll(() => getMotion(provider)).toBe('off');
      await expectConsumer(consumer, MOTION_DISABLED);
    });
  });

  test.describe('nesting', () => {
    const mountNested = async (componentsPage: ComponentsPage, outer: MotionMode, inner: MotionMode) => {
      await componentsPage.mount({
        html: `
          ${CONSUMER_STYLES}
          <mdc-motionprovider motion="${outer}">
            <div class="consumer" id="outer-consumer">Outer</div>
            <mdc-motionprovider motion="${inner}">
              <div class="consumer" id="inner-consumer">Inner</div>
            </mdc-motionprovider>
          </mdc-motionprovider>
        `,
      });

      return {
        outerConsumer: componentsPage.page.locator('#outer-consumer'),
        innerConsumer: componentsPage.page.locator('#inner-consumer'),
      };
    };

    test('the closest provider wins when an inner provider enables motion', async ({ componentsPage }) => {
      const { outerConsumer, innerConsumer } = await mountNested(componentsPage, 'off', 'full');

      await expectConsumer(outerConsumer, MOTION_DISABLED);
      await expectConsumer(innerConsumer, MOTION_ENABLED);
    });

    test('the closest provider wins when an inner provider disables motion', async ({ componentsPage }) => {
      const { outerConsumer, innerConsumer } = await mountNested(componentsPage, 'full', 'off');

      await expectConsumer(outerConsumer, MOTION_ENABLED);
      await expectConsumer(innerConsumer, MOTION_DISABLED);
    });
  });

  test.describe('shadow DOM', () => {
    const getInnerButtonSignal = (componentsPage: ComponentsPage) =>
      componentsPage.page.locator('mdc-button#motion-child').evaluate(element => {
        const innerContent = element.shadowRoot?.querySelector('[part="button-text"]');
        if (!innerContent) {
          throw new Error('Button shadow content not found');
        }
        const styles = getComputedStyle(innerContent);
        return {
          scale: styles.getPropertyValue('--mdc-motion-scale').trim(),
          reducedTransition: styles.getPropertyValue('--mdc-motion-reduced-transition').trim(),
        };
      });

    test('exposes the disabled signal inside the shadow roots of its children', async ({ componentsPage }) => {
      await setup({ componentsPage, motion: 'off' });

      expect(await getInnerButtonSignal(componentsPage)).toStrictEqual({ scale: '0', reducedTransition: 'none' });
    });

    test('exposes the enabled signal inside the shadow roots of its children when motion is enabled', async ({
      componentsPage,
    }) => {
      await setup({ componentsPage, motion: 'full' });

      expect(await getInnerButtonSignal(componentsPage)).toStrictEqual({ scale: '1', reducedTransition: '' });
    });
  });

  test('renders its children', async ({ componentsPage }) => {
    await setup({ componentsPage, motion: 'off' });

    await expect(componentsPage.page.locator('mdc-button#motion-child')).toBeVisible();
  });

  test('accessibility', async ({ componentsPage }) => {
    await setup({ componentsPage, motion: 'full' });

    await componentsPage.accessibility.checkForA11yViolations('mdc-motionprovider-full');
  });
});
