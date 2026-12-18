import type { Locator } from '@playwright/test';

import { ComponentsPage, test, expect } from '../../../config/playwright/setup';
import StickerSheet from '../../../config/playwright/setup/utils/Stickersheet';
import type { Size } from '../accordiongroup/accordiongroup.types';
import { KEYS } from '../../utils/keys';
import { SIZE } from '../accordiongroup/accordiongroup.constants';
import { ROLE } from '../../utils/roles';

import type { Variant } from './accordionbutton.types';
import { VARIANT, TOGGLE_POSITION } from './accordionbutton.constants';

type SetupOptions = {
  componentsPage: ComponentsPage;
  expanded?: boolean;
  disabled?: boolean;
  size?: Size;
  variant?: Variant;
  headerText?: string;
  prefixIcon?: string;
  children?: string;
};

const defaultHeaderText = 'Accordion Header';
const defaultPrefixIcon = 'placeholder-bold';
const defaultContent =
  'Lorem ipsum sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua';

const setup = async (args: SetupOptions) => {
  const { componentsPage, ...restArgs } = args;
  await componentsPage.mount({
    html: `
      <mdc-accordionbutton
        ${restArgs.expanded ? 'expanded' : ''}
        ${restArgs.disabled ? 'disabled' : ''}
        ${restArgs.size ? `size="${restArgs.size}"` : ''}
        ${restArgs.variant ? `variant="${restArgs.variant}"` : ''}
        ${restArgs.prefixIcon ? `prefix-icon="${restArgs.prefixIcon}"` : ''}
        header-text="${restArgs.headerText ?? defaultHeaderText}"
      >
        ${restArgs.children}
      </mdc-accordionbutton>
    `,
    clearDocument: true,
  });

  const accordionButton = componentsPage.page.locator('mdc-accordionbutton');
  const headerButton = accordionButton.locator('[part="header-section"]');
  const content = accordionButton.locator('[part="body-section"]');
  const headerButtonSection = headerButton.locator('[part="header-button-section"]');

  await accordionButton.waitFor();

  return { accordionButton, headerButton, headerButtonSection, content };
};

test.use({ viewport: { width: 500, height: 1000 } });
test.describe('AccordionButton Feature Scenarios', () => {
  test('mdc-accordionbutton', async ({ componentsPage }) => {
    /**
     * VISUAL REGRESSION
     */
    await test.step('visual-regression', async () => {
      const accordionSheet = new StickerSheet(componentsPage, 'mdc-accordionbutton', 'margin: 0.25rem 0;');
      const options = { createNewRow: true };

      // Default accordion button (collapsed)
      accordionSheet.setAttributes({ 'header-text': defaultHeaderText, 'prefix-icon': defaultPrefixIcon });
      await accordionSheet.createMarkupWithCombination({}, options);

      // Expanded accordion button
      accordionSheet.setAttributes({
        'header-text': defaultHeaderText,
        'prefix-icon': defaultPrefixIcon,
        expanded: true,
      });
      accordionSheet.setChildren(defaultContent);
      await accordionSheet.createMarkupWithCombination({ variant: VARIANT, size: SIZE }, options);

      // Disabled state
      accordionSheet.setAttributes({
        'header-text': defaultHeaderText,
        'prefix-icon': defaultPrefixIcon,
        disabled: true,
      });
      await accordionSheet.createMarkupWithCombination({}, options);

      // Leading toggle position (expanded)
      accordionSheet.setAttributes({
        'header-text': defaultHeaderText,
        'prefix-icon': defaultPrefixIcon,
        'toggle-position': TOGGLE_POSITION.LEADING,
        expanded: true,
      });
      accordionSheet.setChildren(defaultContent);
      await accordionSheet.createMarkupWithCombination({}, options);

      await accordionSheet.mountStickerSheet();
      await test.step('matches screenshot of element', async () => {
        await componentsPage.visualRegression.takeScreenshot('mdc-accordionbutton', {
          element: accordionSheet.getWrapperContainer(),
        });
      });
    });

    /**
     * ACCESSIBILITY
     */
    await test.step('accessibility', async () => {
      await setup({ componentsPage });
      await componentsPage.accessibility.checkForA11yViolations('accordionbutton-default');
    });

    /**
     * RENDERING AND VISUAL STATES
     */
    await test.step('rendering and visual states', async () => {
      await test.step('render accordion button with default settings', async () => {
        const { headerButton, headerButtonSection } = await setup({ componentsPage });

        await expect(headerButton).toHaveAttribute('role', ROLE.HEADING);
        await expect(headerButton).toHaveAttribute('aria-level', '3');
        await expect(headerButtonSection).toHaveAttribute('role', ROLE.BUTTON);
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
        expect(await headerButtonSection.textContent()).toContain(defaultHeaderText);
      });

      await test.step('render accordion button with prefix icon', async () => {
        const { headerButton } = await setup({
          componentsPage,
          prefixIcon: defaultPrefixIcon,
          headerText: 'With Icon',
        });

        const icon = headerButton.locator(`mdc-icon[name="${defaultPrefixIcon}"]`);
        await expect(icon).toBeVisible();
        expect(await headerButton.textContent()).toContain('With Icon');
      });

      await test.step('render different sizes', async () => {
        // Test small size (default)
        const small = await setup({ componentsPage, size: SIZE.SMALL });
        await expect(small.accordionButton).toHaveAttribute('size', SIZE.SMALL);

        // Test large size
        const large = await setup({ componentsPage, size: SIZE.LARGE });
        await expect(large.accordionButton).toHaveAttribute('size', SIZE.LARGE);
      });

      await test.step('render different variants', async () => {
        // Test default variant
        const defaultVariant = await setup({ componentsPage, variant: VARIANT.DEFAULT });
        await expect(defaultVariant.accordionButton).toHaveAttribute('variant', VARIANT.DEFAULT);

        // Test borderless variant
        const borderless = await setup({ componentsPage, variant: VARIANT.BORDERLESS });
        await expect(borderless.accordionButton).toHaveAttribute('variant', VARIANT.BORDERLESS);
      });

      await test.step('render empty accordion button content', async () => {
        const { headerButton, headerButtonSection, content } = await setup({
          componentsPage,
          children: '',
          expanded: true,
        });

        await expect(headerButton).toHaveAttribute('role', ROLE.HEADING);
        await expect(headerButton).toHaveAttribute('aria-level', '3');
        await expect(headerButtonSection).toHaveAttribute('role', ROLE.BUTTON);
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'true');
        await expect(content).toBeEmpty();
        await expect(content).toHaveAttribute('role', ROLE.REGION);
      });

      await test.step('render accordion button with invalid icon', async () => {
        const { accordionButton, headerButtonSection } = await setup({ componentsPage, prefixIcon: 'invalid-icon' });

        await expect(accordionButton).toHaveAttribute('prefix-icon', 'invalid-icon');
        await expect(headerButtonSection).toHaveAttribute('role', ROLE.BUTTON);
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
      });
    });

    /**
     * USER INTERACTION
     */
    await test.step('user interaction', async () => {
      await test.step('mouse click on header', async () => {
        const { headerButton, headerButtonSection, content, accordionButton } = await setup({ componentsPage });

        // Initially collapsed
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
        await expect(content).not.toBeVisible();

        // Expand
        let waitForShown = await componentsPage.waitForEvent(accordionButton, 'shown');
        await headerButton.click();
        await expect(waitForShown).toEventEmitted();
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'true');
        await expect(content).toBeVisible();
        await expect(content).toHaveAttribute('role', ROLE.REGION);

        // Collapse
        waitForShown = await componentsPage.waitForEvent(accordionButton, 'shown');
        await headerButton.click();
        await expect(waitForShown).toEventEmitted();
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
        await expect(content).not.toBeVisible();
      });

      await test.step('keyboard navigation', async () => {
        const { headerButton, headerButtonSection, content, accordionButton } = await setup({ componentsPage });

        // Focus the header button
        await componentsPage.actionability.pressTab();
        await expect(headerButton).toBeFocused();

        // Test Enter key
        let waitForShown = await componentsPage.waitForEvent(accordionButton, 'shown');
        await headerButtonSection.press(KEYS.ENTER);
        await expect(waitForShown).toEventEmitted();
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'true');
        await expect(content).toBeVisible();
        await expect(content).toHaveAttribute('role', ROLE.REGION);

        // Test Space key
        waitForShown = await componentsPage.waitForEvent(accordionButton, 'shown');
        await headerButton.press(KEYS.SPACE);
        await expect(waitForShown).toEventEmitted();
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
        await expect(content).not.toBeVisible();
      });

      await test.step('disabled state', async () => {
        const { accordionButton, headerButton, headerButtonSection, content } = await setup({
          componentsPage,
          disabled: true,
        });

        await expect(accordionButton).toHaveAttribute('aria-disabled', 'true');

        // Should not expand when clicked
        await headerButton.click();
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
        await expect(content).not.toBeVisible();

        // Should not respond to keyboard
        await headerButton.focus();
        await headerButton.press(KEYS.ENTER);
        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
      });

      await test.step('spatial navigation', async () => {
        const { content, accordionButton } = await setup({ componentsPage });
        await componentsPage.wrapElement({ wrapperTagName: 'mdc-spatialnavigationprovider' });
        const { keyboard } = componentsPage.page;

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(accordionButton).toBeFocused();

        const waitForShown = await componentsPage.waitForEvent(accordionButton, 'shown');
        await keyboard.press(KEYS.ENTER);
        await expect(waitForShown).toEventEmitted();
        await expect(accordionButton).toHaveAttribute('expanded');
        await expect(content).toBeVisible();
      });
    });

    /**
     * PROGRAMMATIC CONTROL
     */
    await test.step('programmatic control', async () => {
      await test.step('set expanded state programmatically', async () => {
        const { accordionButton, headerButtonSection, content } = await setup({
          componentsPage,
          expanded: false,
        });

        // Expand programmatically
        await accordionButton.evaluate((el: HTMLElement) => {
          el.setAttribute('expanded', '');
        });

        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'true');
        await expect(content).toBeVisible();

        // Collapse programmatically
        await accordionButton.evaluate((el: HTMLElement) => {
          el.removeAttribute('expanded');
        });

        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
        await expect(content).not.toBeVisible();
      });

      await test.step('click method works as expected', async () => {
        const { accordionButton, headerButtonSection, content } = await setup({
          componentsPage,
          expanded: false,
        });

        // Expand programmatically
        const expandClickPromise = await componentsPage.waitForEvent(accordionButton, 'click');
        await accordionButton.evaluate((el: HTMLElement) => el.click());
        await expect(expandClickPromise).toEventEmitted();

        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'true');
        await expect(content).toBeVisible();

        // Collapse programmatically
        const collapseClickPromise = await componentsPage.waitForEvent(accordionButton, 'click');
        await accordionButton.evaluate((el: HTMLElement) => el.click());
        await expect(collapseClickPromise).toEventEmitted();

        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
        await expect(content).not.toBeVisible();
      });

      await test.step('click method works as expected when component disabled', async () => {
        const { accordionButton, headerButtonSection } = await setup({
          componentsPage,
          expanded: false,
          disabled: true,
        });

        const disabledClickPromise = await componentsPage.waitForEvent(accordionButton, 'click');
        await accordionButton.evaluate((el: HTMLElement) => el.click());

        await expect(headerButtonSection).toHaveAttribute('aria-expanded', 'false');
        await expect(disabledClickPromise).not.toEventEmitted();
      });
    });
  });
});

test.describe('AccordionButton collapsed body accessibility', () => {
  // Long durations keep the collapse transition running while its accessibility is checked.
  const SLOW_MOTION_STYLES = `
    mdc-motionprovider.mds-animation {
      --mds-transition-expand: grid-template-rows 5s linear;
      --mds-transition-collapse: grid-template-rows 5s linear;
      --mds-transition-fade-in: opacity 5s linear;
      --mds-transition-fade-out: opacity 5s linear, visibility 5s linear;
    }
  `;

  const mountWithFocusableBody = async (componentsPage: ComponentsPage, motion?: 'full') => {
    const accordionMarkup = `
      <button id="before" type="button">Before</button>
      <mdc-accordionbutton header-text="${defaultHeaderText}">
        <button id="body-action" type="button">Body action</button>
      </mdc-accordionbutton>
      <button id="after" type="button">After</button>
    `;
    await componentsPage.mount({
      html: motion ? `<mdc-motionprovider motion="${motion}">${accordionMarkup}</mdc-motionprovider>` : accordionMarkup,
      clearDocument: true,
    });
    if (motion) {
      await componentsPage.page.addStyleTag({ content: SLOW_MOTION_STYLES });
    }

    const { page } = componentsPage;
    const accordionButton = page.locator('mdc-accordionbutton');
    await accordionButton.waitFor();

    return {
      page,
      accordionButton,
      headerButton: accordionButton.locator('[part="header-section"]'),
      bodyAction: page.locator('#body-action'),
      before: page.locator('#before'),
      after: page.locator('#after'),
    };
  };

  const getRunningBodyTransitions = (accordionButton: Locator) =>
    accordionButton.evaluate(element =>
      (element.shadowRoot?.querySelector('.body-section')?.getAnimations() ?? [])
        .filter((animation): animation is CSSTransition => animation instanceof CSSTransition)
        .map(animation => animation.transitionProperty)
        .sort(),
    );

  const finishBodyTransitions = (accordionButton: Locator) =>
    accordionButton.evaluate(element =>
      element.shadowRoot
        ?.querySelector('.body-section')
        ?.getAnimations({ subtree: true })
        .forEach(animation => animation.finish()),
    );

  test('keeps collapsed body content out of the tab order and accessibility tree', async ({ componentsPage }) => {
    const { page, headerButton, bodyAction, before, after } = await mountWithFocusableBody(componentsPage);
    const bodyActionByRole = page.getByRole('button', { name: 'Body action' });

    await test.step('collapsed body is skipped by keyboard and hidden from assistive technology', async () => {
      await before.focus();
      await page.keyboard.press(KEYS.TAB);
      await expect(headerButton).toBeFocused();
      await page.keyboard.press(KEYS.TAB);
      await expect(after).toBeFocused();
      await expect(bodyActionByRole).toBeHidden();
      await expect(page.getByRole(ROLE.REGION)).toBeHidden();
    });

    await test.step('expanded body is reachable by keyboard and exposed to assistive technology', async () => {
      await headerButton.click();
      await expect(bodyActionByRole).toBeVisible();
      await expect(page.getByRole(ROLE.REGION)).toBeVisible();
      await headerButton.focus();
      await page.keyboard.press(KEYS.TAB);
      await expect(bodyAction).toBeFocused();
    });

    await test.step('collapsing moves focus out of the body and hides it again', async () => {
      await page.locator('mdc-accordionbutton').evaluate(element => element.removeAttribute('expanded'));
      await expect(bodyAction).not.toBeFocused();
      await expect(bodyActionByRole).toBeHidden();
      await headerButton.focus();
      await page.keyboard.press(KEYS.TAB);
      await expect(after).toBeFocused();
    });
  });

  test('keeps body content unreachable while the collapse animates', async ({ componentsPage, browserName }) => {
    const { page, accordionButton, headerButton, bodyAction, after } = await mountWithFocusableBody(
      componentsPage,
      'full',
    );

    await test.step('body is reachable as soon as the expansion starts', async () => {
      await headerButton.click();
      await expect
        .poll(() => getRunningBodyTransitions(accordionButton))
        .toStrictEqual(['grid-template-rows', 'opacity', 'visibility']);
      await headerButton.focus();
      await page.keyboard.press(KEYS.TAB);
      await expect(bodyAction).toBeFocused();
      await finishBodyTransitions(accordionButton);
    });

    await test.step('body is unreachable while the collapse is still visible', async () => {
      await headerButton.click();
      await expect
        .poll(() => getRunningBodyTransitions(accordionButton))
        .toStrictEqual(['grid-template-rows', 'opacity', 'visibility']);
      await expect(bodyAction).not.toBeFocused();
      await headerButton.focus();
      await page.keyboard.press(KEYS.TAB);
      await expect(after).toBeFocused();

      // Playwright role queries ignore inert, so the accessibility tree is read from Chromium directly.
      if (browserName === 'chromium') {
        expect(await componentsPage.accessibility.isIgnoredInAccessibilityTree('#body-action')).toBe(true);
      }

      await expect(page.getByRole('button', { name: 'Body action' })).toBeVisible();
      await finishBodyTransitions(accordionButton);
      await expect(page.getByRole('button', { name: 'Body action' })).toBeHidden();
    });
  });
});
