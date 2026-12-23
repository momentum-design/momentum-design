/* eslint-disable no-await-in-loop */
import { resolve } from 'node:path';

import { ComponentsPage, test, expect } from '../../../config/playwright/setup';

// Setup function to mount sidenavigation and return locators
const setup = async (componentsPage: ComponentsPage, variant: string) => {
  const expanded = variant !== 'fixed-collapsed';
  const html = `
    <div style="height: 90vh; margin: 1rem">
      <mdc-sidenavigation
        variant="${variant}"
        expanded="${expanded}"
        footer-text="%Customer Name%"
        grabber-btn-aria-label="Toggle Side navigation"
      >
        <mdc-navmenuitem icon-name="meetings-bold" nav-id="verify1" label="Meetings" slot="scrollable-menubar"></mdc-navmenuitem>
        <mdc-navmenuitem badge-type="dot" icon-name="audio-call-bold" nav-id="verify2" label="Calling" slot="scrollable-menubar" id="temp" is-active-parent-tooltip-text="Contains active navmenuitem"></mdc-navmenuitem>
        <mdc-menupopover triggerid="temp" slot="scrollable-menubar">
          <mdc-navmenuitem label="Webex App Hub" nav-id="verify3" badge-type="dot"></mdc-navmenuitem>
          <mdc-navmenuitem label="Team Insights" nav-id="verify4"></mdc-navmenuitem>
          <mdc-navmenuitem label="Release Notes" nav-id="verify5" badge-type="counter" counter="2" max-counter="66"></mdc-navmenuitem>
          <mdc-navmenuitem label="Cisco Spaces" nav-id="verify6"></mdc-navmenuitem>
        </mdc-menupopover>
        <mdc-menusection slot="scrollable-menubar" show-divider header-text="Section1">
          <mdc-navmenuitem badge-type="counter" counter="2" max-counter="66" icon-name="chat-bold" nav-id="1" label="Messaging"></mdc-navmenuitem>
          <mdc-navmenuitem icon-name="meetings-bold" nav-id="2" label="Meetings" soft-disabled></mdc-navmenuitem>
          <mdc-navmenuitem badge-type="counter" counter="2" max-counter="66" icon-name="audio-call-bold" nav-id="3" label="Callings"></mdc-navmenuitem>
          <mdc-navmenuitem icon-name="more-circle-bold" nav-id="4" label="More" id="menu-button-trigger" is-active-parent-tooltip-text="Contains active navmenuitem"></mdc-navmenuitem>
          <mdc-menupopover triggerid="menu-button-trigger">
            <mdc-navmenuitem label="App Hub" nav-id="5" badge-type="dot"></mdc-navmenuitem>
            <mdc-navmenuitem label="Personal Insights" nav-id="6"></mdc-navmenuitem>
            <mdc-navmenuitem label="What's new?" nav-id="7" badge-type="counter" counter="2" max-counter="66"></mdc-navmenuitem>
            <mdc-navmenuitem label="Collaboration Tools" nav-id="8" id="share-id" is-active-parent-tooltip-text="Contains active navmenuitem"></mdc-navmenuitem>
            <mdc-menupopover triggerid="share-id">
              <mdc-navmenuitem label="Webex App Hub" nav-id="temp1" badge-type="dot"></mdc-navmenuitem>
              <mdc-navmenuitem label="Team Insights" nav-id="temp2"></mdc-navmenuitem>
              <mdc-navmenuitem label="Release Notes" nav-id="temp3" badge-type="counter" counter="2" max-counter="66"></mdc-navmenuitem>
              <mdc-navmenuitem label="Cisco Spaces" nav-id="temp4"></mdc-navmenuitem>
            </mdc-menupopover>
          </mdc-menupopover>
        </mdc-menusection>
        <mdc-menusection slot="scrollable-menubar" show-divider header-text="Section 2">
          <mdc-navmenuitem badge-type="counter" counter="2" max-counter="66" icon-name="chat-bold" nav-id="9" label="Messaging"></mdc-navmenuitem>
          <mdc-navmenuitem icon-name="meetings-bold" nav-id="10" label="Meetings"></mdc-navmenuitem>
          <mdc-navmenuitem badge-type="dot" icon-name="audio-call-bold" nav-id="11" label="Calling"></mdc-navmenuitem>
        </mdc-menusection>
        <mdc-menusection slot="scrollable-menubar" show-divider header-text="Section 3">
          <mdc-navmenuitem badge-type="counter" counter="2" max-counter="66" icon-name="chat-bold" nav-id="12" label="Messaging"></mdc-navmenuitem>
          <mdc-navmenuitem icon-name="meetings-bold" nav-id="13" label="Meetings"></mdc-navmenuitem>
          <mdc-navmenuitem badge-type="dot" icon-name="audio-call-bold" nav-id="14" label="Calling"></mdc-navmenuitem>
        </mdc-menusection>
        <mdc-menusection slot="scrollable-menubar" header-text="Section 4">
          <mdc-navmenuitem badge-type="counter" counter="2" max-counter="66" icon-name="chat-bold" nav-id="15" label="Messaging"></mdc-navmenuitem>
          <mdc-navmenuitem icon-name="meetings-bold" nav-id="16" label="Meetings"></mdc-navmenuitem>
          <mdc-navmenuitem badge-type="dot" icon-name="audio-call-bold" nav-id="17" label="Calling"></mdc-navmenuitem>
        </mdc-menusection>
        <mdc-menusection slot="fixed-menubar">
          <mdc-navmenuitem badge-type="counter" counter="3" max-counter="66" icon-name="settings-bold" nav-id="18" label="Settings"></mdc-navmenuitem>
          <mdc-navmenuitem icon-name="help-circle-bold" nav-id="19" label="Help" disable-aria-current></mdc-navmenuitem>
        </mdc-menusection>
        <mdc-icon slot="brand-logo" aria-label="This is the brand logo icon" name="apple-bold"></mdc-icon>
      </mdc-sidenavigation>
      <mdc-button>Button on the outside to be focused</mdc-button>
    </div>
  `;

  await componentsPage.mount({ html, clearDocument: true });
  await componentsPage.waitForPendingIcons();
  const sidenav = componentsPage.page.locator('mdc-sidenavigation');
  await sidenav.waitFor();
  const toggleButton = sidenav.locator('[grabber-btn-aria-label], [aria-label="Toggle Side navigation"], mdc-button');
  const fixedNavlist = sidenav.locator('[slot="fixed-menubar"]');
  const scrollableList = sidenav.locator('[slot="scrollable-menubar"]');
  const navMenuItems = sidenav.locator('mdc-navmenuitem');
  const mainMenuNavMenuItem = sidenav.locator('mdc-navmenuitem#menu-button-trigger');
  const mainMenuPopover = sidenav.locator('mdc-menupopover[triggerid="menu-button-trigger"]');
  const toolsMenuItem = sidenav.locator('mdc-navmenuitem#share-id');
  const toolsMenuPopover = sidenav.locator('mdc-menupopover[triggerid="share-id"]');
  const callingNavMenuItem = sidenav.locator('mdc-navmenuitem#temp');
  const callingPopover = sidenav.locator('mdc-menupopover[triggerid="temp"]');
  const mainMenuTooltip = componentsPage.page.locator('mdc-tooltip[triggerid="menu-button-trigger"]');
  const toolsTooltip = componentsPage.page.locator('mdc-tooltip[triggerid="share-id"]');

  return {
    sidenav,
    toggleButton,
    fixedNavlist,
    scrollableList,
    navMenuItems,
    mainMenuNavMenuItem,
    mainMenuPopover,
    toolsMenuItem,
    toolsMenuPopover,
    callingNavMenuItem,
    callingPopover,
    mainMenuTooltip,
    toolsTooltip,
  };
};

const variants = ['flexible', 'flexible-on-hover', 'fixed-expanded', 'fixed-collapsed'];

const mountHeaderMotion = async (componentsPage: ComponentsPage, motion: 'full' | 'off', direction: 'ltr' | 'rtl') => {
  const { page } = componentsPage;
  await componentsPage.mount({
    html: `
      <mdc-motionprovider motion="${motion}" dir="${direction}">
        <mdc-sidenavigation variant="flexible" grabber-btn-aria-label="Toggle navigation">
          <mdc-menusection slot="scrollable-menubar" header-text="Section 1">
            <mdc-navmenuitem icon-name="chat-bold" label="Messaging"></mdc-navmenuitem>
          </mdc-menusection>
        </mdc-sidenavigation>
      </mdc-motionprovider>
    `,
    clearDocument: true,
  });
  await Promise.all(
    ['complete', 'animation'].map(name =>
      page.addStyleTag({
        path: resolve(__dirname, `../../../../assets/tokens/dist/css/motion/${name}.css`),
      }),
    ),
  );
  await componentsPage.waitForPendingIcons();

  const sidenav = page.locator('mdc-sidenavigation');
  const toggle = sidenav.getByRole('button', { name: 'Toggle navigation' });
  return { page, sidenav, toggle };
};

test.describe('SideNavigation header motion', () => {
  (['ltr', 'rtl'] as const).forEach(direction => {
    test(`reverses smoothly when toggled mid-expansion in ${direction}`, async ({ componentsPage }) => {
      const { sidenav, toggle } = await mountHeaderMotion(componentsPage, 'full', direction);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      const expanded = await sidenav.evaluate(element => ({
        width: element.getBoundingClientRect().width,
        itemY: element.querySelector('mdc-navmenuitem')!.getBoundingClientRect().y,
      }));
      await sidenav.evaluate(element => {
        element.shadowRoot!.querySelector<HTMLElement>('mdc-button')!.click();
      });
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect
        .poll(() =>
          sidenav.evaluate(
            element =>
              [...element.getAnimations(), ...element.querySelector('mdc-menusection')!.shadowRoot!.getAnimations()]
                .length,
          ),
        )
        .toBe(0);
      const collapsed = await sidenav.evaluate(element => ({
        width: element.getBoundingClientRect().width,
        itemY: element.querySelector('mdc-navmenuitem')!.getBoundingClientRect().y,
      }));

      const { mid, samples } = await sidenav.evaluate(async element => {
        const section = element.querySelector('mdc-menusection')!;
        const item = section.querySelector('mdc-navmenuitem')!;
        const button = element.shadowRoot!.querySelector<HTMLElement>('mdc-button')!;
        const nextFrame = () =>
          new Promise<void>(resolveFrame => {
            requestAnimationFrame(() => resolveFrame());
          });
        const pausedAnimations = () => {
          const animations = [...element.getAnimations(), ...section.shadowRoot!.getAnimations()];
          animations.forEach(animation => animation.pause());
          const duration = Math.max(
            0,
            ...animations.map(animation => Number(animation.effect!.getComputedTiming().endTime)),
          );
          return { animations, duration };
        };
        const measure = () => ({
          width: element.getBoundingClientRect().width,
          itemY: item.getBoundingClientRect().y,
        });

        button.click();
        await nextFrame();
        const expanding = pausedAnimations();
        expanding.animations.forEach(animation => {
          // eslint-disable-next-line no-param-reassign
          animation.currentTime = expanding.duration / 2;
        });
        const midState = measure();

        button.click();
        await nextFrame();
        const collapsing = pausedAnimations();
        const reversalSamples = [0, 0.25, 0.5, 0.75, 1].map(progress => {
          collapsing.animations.forEach(animation => {
            // eslint-disable-next-line no-param-reassign
            animation.currentTime = collapsing.duration * progress;
          });
          return measure();
        });
        collapsing.animations.forEach(animation => animation.finish());
        return { mid: midState, samples: reversalSamples };
      });

      expect(mid.itemY).toBeGreaterThan(collapsed.itemY);
      expect(mid.itemY).toBeLessThan(expanded.itemY);
      expect(mid.width).toBeGreaterThan(collapsed.width);
      expect(mid.width).toBeLessThan(expanded.width);
      expect(samples[0].itemY).toBeCloseTo(mid.itemY, 0);
      expect(samples[0].width).toBeCloseTo(mid.width, 0);
      samples.slice(1).forEach((sample, index) => {
        expect(sample.itemY).toBeLessThanOrEqual(samples[index].itemY);
        expect(sample.width).toBeLessThanOrEqual(samples[index].width);
      });
      expect(samples.at(-1)).toStrictEqual(collapsed);
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    (['full', 'off'] as const).forEach(motion => {
      test(`reveals section headers without layout jumps with motion=${motion} in ${direction}`, async ({
        componentsPage,
      }) => {
        const { sidenav, toggle } = await mountHeaderMotion(componentsPage, motion, direction);
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        const expanded = await sidenav.evaluate(element => ({
          width: element.getBoundingClientRect().width,
          itemY: element.querySelector('mdc-navmenuitem')!.getBoundingClientRect().y,
        }));
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect
          .poll(() =>
            sidenav.evaluate(
              element =>
                [...element.getAnimations(), ...element.querySelector('mdc-menusection')!.shadowRoot!.getAnimations()]
                  .length,
            ),
          )
          .toBe(0);
        const collapsed = await sidenav.evaluate(element => ({
          width: element.getBoundingClientRect().width,
          itemY: element.querySelector('mdc-navmenuitem')!.getBoundingClientRect().y,
        }));
        expect(expanded.width).toBeGreaterThan(collapsed.width);
        expect(expanded.itemY).toBeGreaterThan(collapsed.itemY);

        for (const expanding of [true, false]) {
          const { samples, animationCount } = await sidenav.evaluate(async element => {
            const section = element.querySelector('mdc-menusection')!;
            const item = section.querySelector('mdc-navmenuitem')!;
            element.shadowRoot!.querySelector<HTMLElement>('mdc-button')!.click();
            await new Promise<void>(resolveFrame => {
              requestAnimationFrame(() => resolveFrame());
            });
            const animations = [...element.getAnimations(), ...section.shadowRoot!.getAnimations()];
            animations.forEach(animation => animation.pause());
            const duration = Math.max(
              0,
              ...animations.map(animation => Number(animation.effect!.getComputedTiming().endTime)),
            );
            const samples = [0, 0.25, 0.5, 0.75, 1].map(progress => {
              animations.forEach(animation => {
                // eslint-disable-next-line no-param-reassign
                animation.currentTime = duration * progress;
              });
              return {
                width: element.getBoundingClientRect().width,
                itemY: item.getBoundingClientRect().y,
              };
            });
            animations.forEach(animation => animation.finish());
            return { samples, animationCount: animations.length };
          });
          const start = expanding ? collapsed : expanded;
          const end = expanding ? expanded : collapsed;
          expect(samples[0]).toStrictEqual(motion === 'full' ? start : end);
          expect(samples.at(-1)).toStrictEqual(end);
          if (motion === 'full') {
            expect(animationCount).toBeGreaterThan(0);
            expect(samples[2].itemY).toBeGreaterThan(collapsed.itemY);
            expect(samples[2].itemY).toBeLessThan(expanded.itemY);
            samples.slice(1).forEach((sample, index) => {
              expect(sample.itemY).toBeGreaterThanOrEqual(collapsed.itemY);
              expect(sample.itemY).toBeLessThanOrEqual(expanded.itemY);
              expect((sample.itemY - samples[index].itemY) * (expanding ? 1 : -1)).toBeGreaterThanOrEqual(0);
            });
          } else {
            expect(animationCount).toBe(0);
            expect(samples).toStrictEqual([end, end, end, end, end]);
          }
          await expect(toggle).toHaveAttribute('aria-expanded', String(expanding));
        }
      });
    });
  });
});

test.describe.parallel('SideNavigation (Nested, all scenarios, all variants)', () => {
  test.setTimeout(60000);
  variants.forEach(variant => {
    test(`user scenarios for ${variant} variant`, async ({ componentsPage }) => {
      const {
        sidenav,
        toggleButton,
        fixedNavlist,
        scrollableList,
        navMenuItems,
        mainMenuNavMenuItem,
        mainMenuPopover,
        toolsMenuItem,
        toolsMenuPopover,
        callingNavMenuItem,
        callingPopover,
        mainMenuTooltip,
        toolsTooltip,
      } = await setup(componentsPage, variant);

      await test.step('attributes', async () => {
        // Main sidenavigation attributes
        await expect(sidenav).toHaveAttribute('variant', variant);
        await expect(sidenav).toHaveAttribute('footer-text', '%Customer Name%');
        await expect(sidenav).toHaveAttribute('grabber-btn-aria-label', 'Toggle Side navigation');

        // Expanded/collapsed attribute
        if (variant === 'fixed-collapsed') {
          await expect(sidenav).not.toHaveAttribute('expanded');
        } else {
          await expect(sidenav).toHaveAttribute('expanded', 'true');
        }

        // Toggle button aria attributes (flexible only)
        if (variant === 'flexible') {
          await expect(toggleButton).toHaveAttribute('aria-label', 'Toggle Side navigation');
          await expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
        }

        // toggle button should be invisible for flexible-on-hover
        if (variant === 'flexible-on-hover') {
          await expect(toggleButton).toHaveCSS('opacity', '0');
        }

        // Menuitem attributes
        const firstNavMenuItem = navMenuItems.first();
        await expect(firstNavMenuItem).toHaveAttribute('icon-name', 'meetings-bold');
        await expect(firstNavMenuItem).toHaveAttribute('nav-id', 'verify1');
        await expect(firstNavMenuItem).toHaveAttribute('label', 'Meetings');

        // Soft-disabled menuitem
        const softDisabled = sidenav.locator('mdc-navmenuitem[soft-disabled]').first();
        await expect(softDisabled).toHaveAttribute('soft-disabled');
        await expect(softDisabled).toHaveAttribute('aria-disabled', 'true');
      });

      await test.step('interactions', async () => {
        // Default state of sidenavigation
        await componentsPage.visualRegression.takeScreenshot(`sidenavigation-${variant}-default`);
        await componentsPage.accessibility.checkForA11yViolations(`sidenavigation-${variant}-default`);

        // --- Expand/Collapse (flexible only) ---
        if (variant === 'flexible' || variant === 'flexible-on-hover') {
          await test.step('Collapse and expand sidenavigation using keyboard', async () => {
            const firstNavMenuItem = navMenuItems.first();
            const firstNavMenuItemInFixedBar = fixedNavlist.locator('mdc-navmenuitem').first();
            await componentsPage.actionability.pressAndCheckFocus('Tab', [
              firstNavMenuItem,
              firstNavMenuItemInFixedBar,
              toggleButton,
            ]);
            const waitForToggleAfterEnter = await componentsPage.waitForEvent(sidenav, 'toggle');

            await componentsPage.page.keyboard.press('Enter');
            await expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
            await expect(toggleButton.locator('mdc-icon[name="arrow-right-regular"]')).toBeVisible();
            await componentsPage.waitForPendingIcons();
            await expect(waitForToggleAfterEnter).toEventEmitted();
            await componentsPage.visualRegression.takeScreenshot(`sidenavigation-${variant}`, {
              source: 'userflow',
              fileNameSuffix: 'collapsed-view',
            });
            await componentsPage.accessibility.checkForA11yViolations(`sidenavigation-${variant}-collapsed`);

            const waitForToggleAfterSpace = await componentsPage.waitForEvent(sidenav, 'toggle');
            await componentsPage.page.keyboard.press('Space');
            await expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
            await expect(toggleButton.locator('mdc-icon[name="arrow-left-regular"]')).toBeVisible();
            await expect(waitForToggleAfterSpace).toEventEmitted();
          });
          await test.step('Collapse and expand sidenavigation using mouse', async () => {
            const waitForToggleAfterClick = await componentsPage.waitForEvent(sidenav, 'toggle');
            await toggleButton.click();
            await expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
            await expect(toggleButton.locator('mdc-icon[name="arrow-right-regular"]')).toBeVisible();
            await expect(waitForToggleAfterClick).toEventEmitted();

            const waitForToggleAfterExpanded = await componentsPage.waitForEvent(sidenav, 'toggle');
            await toggleButton.click();
            await expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
            await expect(toggleButton.locator('mdc-icon[name="arrow-left-regular"]')).toBeVisible();
            await expect(waitForToggleAfterExpanded).toEventEmitted();
          });

          if (variant === 'flexible-on-hover' && test.info().project.name !== 'webkit') {
            await test.step('Focus outside of sidenavigation hides grabber button (variant flexible-on-hover only)', async () => {
              await componentsPage.page.mouse.move(0, 0);
              await expect(toggleButton).toBeFocused();
              await componentsPage.page.keyboard.press('Tab');
              await expect(
                componentsPage.page.locator('mdc-button:has-text("Button on the outside to be focused")'),
              ).toBeFocused();
              await expect(toggleButton).toHaveCSS('opacity', '0');
            });
            await test.step('Hovering over sidenavigation shows grabber button (variant flexible-on-hover only)', async () => {
              await sidenav.hover();
              await expect(toggleButton).toHaveCSS('opacity', '1');
            });
            await test.step('Moving mouse away from sidenavigation hides grabber button (variant flexible-on-hover only)', async () => {
              await componentsPage.page.mouse.move(0, 0);
              await expect(toggleButton).toHaveCSS('opacity', '0');
            });
          } else if (variant === 'flexible-on-hover') {
            // Collapsing via mouse resets the hover/focus tracking of the grabber button. WebKit only re-fires
            // `mouseenter` on the following click if it already processed the pointer leaving the collapsed sidenavigation,
            // which is a race. Re-focusing via keyboard makes the grabber button visible regardless of the hover state.
            await test.step('Re-focus grabber button via keyboard to keep it visible (variant flexible-on-hover only)', async () => {
              await componentsPage.actionability.pressShiftTab();
              await componentsPage.actionability.pressTab();
              await expect(toggleButton).toBeFocused();
              await expect(sidenav).toHaveAttribute('data-grabber-visible');
            });
          }
        }

        // --- Scroll Behavior ---
        await test.step('Scroll to reveal more top menuitems and keep fixed section pinned', async () => {
          const lastNavMenuItem = scrollableList.locator('mdc-navmenuitem').last();
          await lastNavMenuItem.scrollIntoViewIfNeeded();
          await expect(lastNavMenuItem).toBeVisible();
          await expect(fixedNavlist).toBeVisible();
          await componentsPage.visualRegression.takeScreenshot(`sidenavigation-${variant}`, {
            source: 'userflow',
            fileNameSuffix: 'scrolled-view',
          });
          await componentsPage.accessibility.checkForA11yViolations(`sidenavigation-${variant}-scrolled-view`);
        });

        // --- Top-level menuitem selection ---
        await test.step('Select a top level menuitem by mouse', async () => {
          await navMenuItems.first().click();
          await expect(navMenuItems.first()).toHaveAttribute('aria-current', 'page');
        });
        await test.step('Select a top level menuitem by keyboard', async () => {
          await setup(componentsPage, variant);
          await componentsPage.actionability.pressTab();
          await expect(navMenuItems.first()).toBeFocused();
          await componentsPage.page.keyboard.press('Enter');
          await expect(navMenuItems.first()).toHaveAttribute('aria-current', 'page');
        });

        // --- Actionable/soft-disabled menuitem ---
        await test.step('Clicking a soft-disabled menuitem should not trigger any action', async () => {
          const softDisabled = sidenav.locator('mdc-navmenuitem[soft-disabled]').first();
          await expect(softDisabled).toHaveAttribute('soft-disabled');
          await expect(softDisabled).toHaveAttribute('aria-disabled', 'true');
          await softDisabled.click({ force: true });
          await expect(softDisabled).not.toHaveAttribute('aria-current', 'page');
        });
        await test.step('Keyboard activation on soft-disabled menuitem should not trigger any action', async () => {
          await setup(componentsPage, variant);
          await componentsPage.actionability.pressTab();
          const firstMenuSectionNavMenuItem = sidenav
            .locator('mdc-menusection')
            .first()
            .locator('mdc-navmenuitem')
            .first();
          const secondMenuSectionNavMenuItem = sidenav
            .locator('mdc-menusection')
            .first()
            .locator('mdc-navmenuitem')
            .nth(1);
          await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [
            navMenuItems.nth(1),
            firstMenuSectionNavMenuItem,
            secondMenuSectionNavMenuItem,
          ]);
          const softDisabled = secondMenuSectionNavMenuItem;
          await expect(softDisabled).toHaveAttribute('soft-disabled');
          await expect(softDisabled).toHaveAttribute('aria-disabled', 'true');
          await componentsPage.page.keyboard.press('Enter');
          await expect(softDisabled).not.toHaveAttribute('aria-current', 'page');
        });

        // --- Nested menuitem: open submenu ---
        await test.step('Open/close submenu to reveal/hide nested menuitems (mouse)', async () => {
          // check for main menu item
          await mainMenuNavMenuItem.click();
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(mainMenuPopover).toBeVisible();
          await mainMenuNavMenuItem.click();
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'false');
          await expect(mainMenuPopover).not.toBeVisible();

          // check for calling menu item
          await callingNavMenuItem.click();
          await expect(callingNavMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(callingPopover).toBeVisible();
          await callingNavMenuItem.click();
          await expect(callingNavMenuItem).toHaveAttribute('aria-expanded', 'false');
          await expect(callingPopover).not.toBeVisible();
        });
        await test.step('Open submenu to reveal nested menuitems (keyboard)', async () => {
          // check for main menu item
          await setup(componentsPage, variant);
          await mainMenuNavMenuItem.focus();
          await componentsPage.page.keyboard.press('Enter');
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(mainMenuPopover).toBeVisible();
          await componentsPage.visualRegression.takeScreenshot(`sidenavigation-${variant}`, {
            source: 'userflow',
            fileNameSuffix: 'mainmenu-popover',
          });

          // check for calling menu item
          await setup(componentsPage, variant);
          await componentsPage.actionability.pressTab();
          await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [callingNavMenuItem]);
          await componentsPage.page.keyboard.press('Enter');
          await expect(callingNavMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(callingPopover).toBeVisible();
        });

        await test.step('ArrowRight from a submenu closes the current popover before moving to next parent', async () => {
          await setup(componentsPage, variant);
          await callingNavMenuItem.focus();
          await componentsPage.page.keyboard.press('ArrowRight');
          await expect(callingPopover).toBeVisible();
          await expect(callingPopover.locator('mdc-navmenuitem').first()).toBeFocused();

          await componentsPage.page.keyboard.press('ArrowRight');

          await expect(callingPopover).not.toBeVisible();
          await expect(
            sidenav.locator('mdc-menusection[slot="scrollable-menubar"]').first().locator('mdc-navmenuitem').first(),
          ).toBeFocused();
        });

        // --- Nested menuitem: select nested menuitem (1st level submenu) ---
        await test.step('Select nested menuitem with mouse inside 1st level submenu', async () => {
          await setup(componentsPage, variant);
          await mainMenuNavMenuItem.click();
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(mainMenuPopover).toBeVisible();
          const nestedItem = mainMenuPopover.locator('mdc-navmenuitem').first();
          await nestedItem.click();
          await expect(nestedItem).toHaveAttribute('aria-current', 'page');
          await expect(mainMenuPopover).not.toBeVisible();
          await expect(mainMenuNavMenuItem).toHaveAttribute('active', '');
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'false');
        });

        await test.step('Select nested menuitem with keyboard inside 1st level submenu', async () => {
          await setup(componentsPage, variant);
          await mainMenuNavMenuItem.focus();
          await componentsPage.page.keyboard.press('Enter');
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(mainMenuPopover).toBeVisible();
          const nestedItem = mainMenuPopover.locator('mdc-navmenuitem').first();
          await expect(nestedItem).toBeFocused();
          await componentsPage.page.keyboard.press('Enter');
          await expect(nestedItem).toHaveAttribute('aria-current', 'page');
          await expect(mainMenuPopover).not.toBeVisible();
          await expect(mainMenuNavMenuItem).toBeFocused();
          await expect(mainMenuNavMenuItem).toHaveAttribute('active', '');
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'false');
        });

        // --- Nested menuitem: select nested menuitem (2nd level submenu) ---
        await test.step('Select nested menuitem with mouse inside 2nd level submenu', async () => {
          await setup(componentsPage, variant);
          await mainMenuNavMenuItem.click();
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(mainMenuPopover).toBeVisible();
          await toolsMenuItem.click();
          await expect(toolsMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(toolsMenuPopover).toBeVisible();
          const nestedItem = toolsMenuPopover.locator('mdc-navmenuitem').first();
          await nestedItem.click();
          await expect(nestedItem).toHaveAttribute('aria-current', 'page');
          await expect(toolsMenuPopover).not.toBeVisible();
          await expect(mainMenuPopover).not.toBeVisible();
          await expect(toolsMenuItem).toHaveAttribute('active', '');
          await expect(mainMenuNavMenuItem).toHaveAttribute('active', '');
          await expect(toolsMenuItem).toHaveAttribute('aria-expanded', 'false');
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'false');
        });

        // --- Re-engaging with previously selected parent using mouse ---
        await test.step('Hovering with mouse over activated parent menuitem shows tooltip', async () => {
          // top level
          await mainMenuNavMenuItem.hover();
          await expect(mainMenuTooltip).toBeVisible();
          const text1 = await mainMenuTooltip.textContent();
          expect(text1?.trim()).toBe('Contains active navmenuitem');
          // nested level
          await mainMenuNavMenuItem.click();
          await toolsMenuItem.hover();
          await expect(toolsTooltip).toBeVisible();
          const text2 = await toolsTooltip.textContent();
          expect(text2?.trim()).toBe('Contains active navmenuitem');
        });

        await test.step('Select nested menuitem with keyboard inside 2nd level submenu', async () => {
          await setup(componentsPage, variant);

          await componentsPage.actionability.pressTab();
          await expect(navMenuItems.first()).toBeFocused();
          await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [
            navMenuItems.nth(1),
            sidenav
              .locator('mdc-navmenuitem:has-text("Messaging")')
              .first()
              .or(sidenav.locator('mdc-navmenuitem[aria-label="Messaging"]').first()),
            sidenav
              .locator('mdc-navmenuitem:has-text("Meetings")')
              .nth(1)
              .or(sidenav.locator('mdc-navmenuitem[aria-label="Meetings"]').nth(1)),
            sidenav
              .locator('mdc-navmenuitem:has-text("Callings")')
              .first()
              .or(sidenav.locator('mdc-navmenuitem[aria-label="Callings"]').first()),
            mainMenuNavMenuItem,
          ]);
          await componentsPage.page.keyboard.press('Enter');
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(mainMenuPopover).toBeVisible();

          const items = mainMenuPopover.locator('mdc-navmenuitem');
          await expect(items.first()).toBeFocused();
          await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [
            items.nth(1),
            items.nth(2),
            toolsMenuItem,
          ]);
          await componentsPage.page.keyboard.press('Enter');
          await expect(toolsMenuItem).toHaveAttribute('aria-expanded', 'true');
          await expect(toolsMenuPopover).toBeVisible();
          const nestedItem = toolsMenuPopover.locator('mdc-navmenuitem').first();
          await expect(nestedItem).toBeFocused();
          await componentsPage.page.waitForTimeout(500); // wait for focus styles to be visible
          await componentsPage.page.keyboard.press('Enter');
          await expect(nestedItem).toHaveAttribute('aria-current', 'page');
          await expect(toolsMenuPopover).not.toBeVisible();
          await expect(mainMenuPopover).not.toBeVisible();
          await expect(mainMenuNavMenuItem).toBeFocused();
          await expect(toolsMenuItem).toHaveAttribute('active', '');
          await expect(mainMenuNavMenuItem).toHaveAttribute('active', '');
          await expect(toolsMenuItem).toHaveAttribute('aria-expanded', 'false');
          await expect(mainMenuNavMenuItem).toHaveAttribute('aria-expanded', 'false');
        });

        // --- Re-engaging with previously selected parent using keyboard ---
        await test.step('Focusing with keyboard over activated parent menuitem shows tooltip', async () => {
          // top level
          if (['webkit', 'firefox'].includes(test.info().project.name)) {
            // hover to focus workaround for webkit and firefox (webkit and firefox work fine locally, but do not show the
            // tooltip automatically on focusing back - needs to be investigated why not working in e2e test)
            await mainMenuNavMenuItem.hover();
          }
          await expect(mainMenuTooltip).toBeVisible();
          const text1 = await mainMenuTooltip.textContent();
          expect(text1?.trim()).toBe('Contains active navmenuitem');
          await componentsPage.visualRegression.takeScreenshot(`sidenavigation-${variant}`, {
            source: 'userflow',
            fileNameSuffix: 'active-parent-tooltip',
          });
          // nested level
          await componentsPage.page.keyboard.press('ArrowRight');
          await expect(toolsMenuItem).toBeFocused();
          await expect(toolsTooltip).toBeVisible();
          const text2 = await toolsTooltip.textContent();
          expect(text2?.trim()).toBe('Contains active navmenuitem');
          await componentsPage.visualRegression.takeScreenshot(`sidenavigation-${variant}`, {
            source: 'userflow',
            fileNameSuffix: 'active-nested-tooltip',
          });
          await componentsPage.page.keyboard.press('ArrowRight');
          await expect(toolsMenuPopover).toBeVisible();
          const nestedItem = toolsMenuPopover.locator('mdc-navmenuitem').first();
          await expect(nestedItem).toBeFocused();
          await expect(nestedItem).toHaveAttribute('aria-current', 'page');
          await expect(nestedItem).toHaveAttribute('active', '');
          await componentsPage.visualRegression.takeScreenshot(`sidenavigation-${variant}-nested-active-navmenuitem`);
        });

        // --- Focus Management and Tab Behavior ---
        await test.step('Tabbing into, through, and out of the SideNavigation', async () => {
          await setup(componentsPage, variant);
          // Tab to first navmenuitem in scrollable slot
          await componentsPage.actionability.pressTab();
          const firstScrollableNav = sidenav.locator('mdc-navmenuitem[slot="scrollable-menubar"]').first();
          await expect(firstScrollableNav).toBeFocused();
          // Tab to first navmenuitem in fixed slot
          await componentsPage.actionability.pressTab();
          const firstFixedNav = sidenav.locator('mdc-menusection[slot="fixed-menubar"] > mdc-navmenuitem').first();
          await expect(firstFixedNav).toBeFocused();
          // If flexible, Tab to toggle button
          if (variant === 'flexible') {
            await componentsPage.actionability.pressTab();
            await expect(toggleButton).toBeFocused();
          }
        });
        await test.step('Shift+Tab moves backward through focusable elements', async () => {
          await setup(componentsPage, variant);
          // First, tab through to the end of the focusable elements
          await componentsPage.actionability.pressTab(); // scrollable navmenuitem
          await componentsPage.actionability.pressTab(); // fixed navmenuitem
          if (variant === 'flexible') {
            await componentsPage.actionability.pressTab(); // toggle button
            // Now shift+tab: toggle button -> fixed navmenuitem -> scrollable navmenuitem
            await expect(toggleButton).toBeFocused();
            await componentsPage.actionability.pressShiftTab();
            const firstFixedNav = sidenav.locator('mdc-menusection[slot="fixed-menubar"] > mdc-navmenuitem').first();
            await expect(firstFixedNav).toBeFocused();
            await componentsPage.actionability.pressShiftTab();
            const firstScrollableNav = sidenav.locator('mdc-navmenuitem[slot="scrollable-menubar"]').first();
            await expect(firstScrollableNav).toBeFocused();
          } else {
            // Not flexible: shift+tab from fixed navmenuitem -> scrollable navmenuitem
            const firstFixedNav = sidenav.locator('mdc-menusection[slot="fixed-menubar"] > mdc-navmenuitem').first();
            await expect(firstFixedNav).toBeFocused();
            await componentsPage.actionability.pressShiftTab();
            const firstScrollableNav = sidenav.locator('mdc-navmenuitem[slot="scrollable-menubar"]').first();
            await expect(firstScrollableNav).toBeFocused();
          }
        });

        // --- Close submenu using Escape ---
        await test.step('Close submenu using Escape', async () => {
          await mainMenuNavMenuItem.click();
          await expect(mainMenuPopover).toBeVisible();
          await componentsPage.page.keyboard.press('Escape');
          await expect(mainMenuPopover).not.toBeVisible();
        });
      });
    });
  });
});

// Setup function to mount dropdown sidenavigation and return locators
const setupDropdown = async (componentsPage: ComponentsPage, variant: string, expanded = true) => {
  const html = `
    <div style="height: 90vh; margin: 1rem">
      <mdc-sidenavigation
        variant="${variant}"
        ${expanded ? 'expanded' : ''}
        footer-text="%Customer Name%"
        grabber-btn-aria-label="Toggle Side navigation"
        submenu-type="dropdown"
      >
        <mdc-menusection slot="scrollable-menubar" show-divider>
          <mdc-navmenuitem
            icon-name="chat-bold"
            nav-id="1"
            label="Messaging"
            tooltip-text="Messaging"
          ></mdc-navmenuitem>
          <mdc-navmenuitem
            icon-name="meetings-bold"
            nav-id="2"
            label="Meetings"
            tooltip-text="Meetings"
          ></mdc-navmenuitem>
        </mdc-menusection>

        <mdc-menusection slot="scrollable-menubar" show-divider header-text="Section 1">
          <mdc-navmenuitem
            icon-name="chat-bold"
            nav-id="3"
            label="Parent Item"
            id="dropdown-trigger-1"
            tooltip-text="Parent Item"
            is-active-parent-tooltip-text="Parent Item, contains active navmenuitem"
          ></mdc-navmenuitem>
          <div data-trigger="dropdown-trigger-1">
            <mdc-navmenuitem label="Child 1" nav-id="3-1"></mdc-navmenuitem>
            <mdc-navmenuitem label="Child 2" nav-id="3-2"></mdc-navmenuitem>
            <mdc-navmenuitem label="Child 3" nav-id="3-3"></mdc-navmenuitem>
          </div>

          <mdc-navmenuitem
            icon-name="meetings-bold"
            nav-id="4"
            label="Parent Item 2"
            id="dropdown-trigger-2"
            tooltip-text="Parent Item 2"
            is-active-parent-tooltip-text="Parent Item 2, contains active navmenuitem"
          ></mdc-navmenuitem>
          <div data-trigger="dropdown-trigger-2">
            <mdc-navmenuitem label="Child A" nav-id="4-1"></mdc-navmenuitem>
            <mdc-navmenuitem label="Child B" nav-id="4-2"></mdc-navmenuitem>
          </div>

          <mdc-navmenuitem
            icon-name="audio-call-bold"
            nav-id="5"
            label="Regular Item"
            tooltip-text="Regular Item"
          ></mdc-navmenuitem>
        </mdc-menusection>

        <mdc-menusection slot="fixed-menubar">
          <mdc-navmenuitem icon-name="settings-bold" nav-id="6" label="Settings" tooltip-text="Settings"></mdc-navmenuitem>
        </mdc-menusection>

        <mdc-icon slot="brand-logo" aria-label="Brand logo" name="apple-bold"></mdc-icon>
      </mdc-sidenavigation>
    </div>
  `;

  await componentsPage.mount({ html, clearDocument: true });
  await componentsPage.waitForPendingIcons();
  const sidenav = componentsPage.page.locator('mdc-sidenavigation');
  await sidenav.waitFor();

  const meetingsMenuItem = sidenav.locator('mdc-navmenuitem[nav-id="2"]');
  const parentItem1 = sidenav.locator('mdc-navmenuitem#dropdown-trigger-1');
  const parentItem2 = sidenav.locator('mdc-navmenuitem#dropdown-trigger-2');
  const dropdownContainer1 = sidenav.locator('div[data-trigger="dropdown-trigger-1"]');
  const dropdownContainer2 = sidenav.locator('div[data-trigger="dropdown-trigger-2"]');
  const child1 = dropdownContainer1.locator('mdc-navmenuitem').nth(0);
  const child2 = dropdownContainer1.locator('mdc-navmenuitem').nth(1);
  const child3 = dropdownContainer1.locator('mdc-navmenuitem').nth(2);
  const regularItem = sidenav.locator('mdc-navmenuitem[nav-id="5"]');
  const toggleButton = sidenav.locator('[aria-label="Toggle Side navigation"]');

  return {
    sidenav,
    meetingsMenuItem,
    parentItem1,
    parentItem2,
    dropdownContainer1,
    dropdownContainer2,
    child1,
    child2,
    child3,
    regularItem,
    toggleButton,
  };
};

test.describe.parallel('SideNavigation (Dropdown mode)', () => {
  test.setTimeout(60000);

  test('dropdown expanded interactions', async ({ componentsPage }) => {
    const { sidenav, parentItem1, dropdownContainer1, child1, child2, child3 } = await setupDropdown(
      componentsPage,
      'flexible',
    );

    await test.step('attributes – submenu-type is dropdown', async () => {
      await expect(sidenav).toHaveAttribute('submenu-type', 'dropdown');
      await expect(sidenav).toHaveAttribute('expanded');
    });

    await test.step('dropdown containers are initially hidden', async () => {
      await expect(dropdownContainer1).toHaveCSS('display', 'none');
    });

    await test.step('clicking parent opens dropdown inline', async () => {
      await parentItem1.click();
      await expect(parentItem1).toHaveAttribute('aria-expanded', 'true');
      await expect(dropdownContainer1).toHaveCSS('display', 'flex');
      await expect(child1).toBeVisible();
      await expect(child2).toBeVisible();
      await expect(child3).toBeVisible();

      // Tooltip should NOT be visible when dropdown is open (renderDynamicTooltip returns early if dropdownOpen)
      const parentItem1Tooltip = componentsPage.page.locator(`mdc-tooltip[triggerid="dropdown-trigger-1"]`);
      await expect(parentItem1Tooltip).not.toBeAttached();

      await componentsPage.visualRegression.takeScreenshot('sidenavigation-dropdown-expanded-open');
      await componentsPage.accessibility.checkForA11yViolations('sidenavigation-dropdown-expanded-open');
    });

    await test.step('clicking parent again closes dropdown', async () => {
      await parentItem1.click();
      await expect(dropdownContainer1).toHaveCSS('display', 'none');
      await expect(parentItem1).not.toHaveAttribute('aria-expanded');
    });

    await test.step('selecting a child marks only the child as active, not parent', async () => {
      // Open the dropdown
      await parentItem1.click();
      await expect(dropdownContainer1).toHaveCSS('display', 'flex');

      // Click a child item
      await child2.click();
      await expect(child2).toHaveAttribute('aria-current', 'page');
      await expect(child2).toHaveAttribute('active', '');

      // Parent should NOT have active attribute while dropdown is open
      await expect(parentItem1).not.toHaveAttribute('active');

      await componentsPage.visualRegression.takeScreenshot('sidenavigation-dropdown-child-active');
      await componentsPage.accessibility.checkForA11yViolations('sidenavigation-dropdown-child-active');
    });

    await test.step('closing dropdown with active child shows parent as active', async () => {
      // Close the dropdown using escape key
      await componentsPage.page.keyboard.press('Escape');
      await expect(dropdownContainer1).toHaveCSS('display', 'none');

      // Parent should now show as active because it has an active child
      await expect(parentItem1).toHaveAttribute('active', '');

      // Tooltip should now be visible (is-active-parent-tooltip-text) when dropdown is closed and parent has active child
      const parentItem1Tooltip = componentsPage.page.locator(`mdc-tooltip[triggerid="dropdown-trigger-1"]`);
      await parentItem1.hover();

      await expect(parentItem1Tooltip).toBeVisible();
      const tooltipText = await parentItem1Tooltip.textContent();
      expect(tooltipText?.trim()).toBe('Parent Item, contains active navmenuitem');

      await componentsPage.visualRegression.takeScreenshot('sidenavigation-dropdown', {
        source: 'userflow',
        fileNameSuffix: 'closed-parent-active',
      });
      await componentsPage.accessibility.checkForA11yViolations('sidenavigation-dropdown-closed-parent-active');
    });

    await test.step('re-opening dropdown removes active from parent', async () => {
      // Open the dropdown again
      await parentItem1.click();
      await expect(dropdownContainer1).toHaveCSS('display', 'flex');

      // Parent should lose active styling when dropdown is open
      await expect(parentItem1).not.toHaveAttribute('active');
      // Child should still be active
      await expect(child2).toHaveAttribute('active', '');
    });

    await test.step('selecting a different child updates active state', async () => {
      // Click a different child
      await child3.click();
      await expect(child3).toHaveAttribute('aria-current', 'page');
      await expect(child3).toHaveAttribute('active', '');
      // Previous child should lose active
      await expect(child2).not.toHaveAttribute('aria-current');
      await expect(child2).not.toHaveAttribute('active');
    });
  });

  test('dropdown keyboard interactions', async ({ componentsPage }) => {
    const { meetingsMenuItem, parentItem1, dropdownContainer1, dropdownContainer2, child1, child2, child3 } =
      await setupDropdown(componentsPage, 'flexible');

    await test.step('ArrowDown on closed parent does NOT open dropdown', async () => {
      await parentItem1.focus();
      await componentsPage.page.keyboard.press('ArrowDown');
      // Dropdown should remain closed
      await expect(dropdownContainer1).toHaveCSS('display', 'none');
      await expect(parentItem1).not.toHaveAttribute('aria-expanded', 'true');
    });

    await test.step('ArrowDown navigates through children and wraps focus', async () => {
      await parentItem1.focus();
      // Open the dropdown first via enter key
      await componentsPage.page.keyboard.press('Enter');
      await expect(parentItem1).toHaveAttribute('aria-expanded', 'true');

      // Now ArrowDown should navigate through children
      await expect(child1).toBeFocused();
      await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [child2, child3, child1]);
    });

    await test.step('ArrowUp navigates back through children and wraps focus', async () => {
      // child1 is focused from the previous step
      await componentsPage.actionability.pressAndCheckFocus('ArrowUp', [child3, child2, child1]);
    });

    await test.step('Escape closes dropdown and focuses parent', async () => {
      // Navigate back into the dropdown
      await componentsPage.page.keyboard.press('ArrowDown');
      await expect(child2).toBeFocused();

      await componentsPage.page.keyboard.press('Escape');
      await expect(dropdownContainer1).toHaveCSS('display', 'none');
      await expect(parentItem1).toBeFocused();
      await expect(parentItem1).not.toHaveAttribute('aria-expanded');
    });

    await test.step('ArrowRight from child navigates to first child in the next dropdown item', async () => {
      // Open dropdown1 and focus first child
      await parentItem1.click();
      await expect(parentItem1).toHaveAttribute('aria-expanded', 'true');
      await expect(child1).toBeFocused();

      // ArrowRight should move focus to the first child of the next parent item (dropdown2)
      await componentsPage.page.keyboard.press('ArrowRight');
      const dropdownContainer2Child1 = dropdownContainer2.locator('mdc-navmenuitem').nth(0);
      await expect(dropdownContainer2Child1).toBeFocused();
    });

    await test.step('ArrowLeft from child in second dropdown navigates back to first child of the previous parent item', async () => {
      // Open parentItem2 dropdown and focus first child
      const dropdownContainer2Child1 = dropdownContainer2.locator('mdc-navmenuitem').nth(0);
      await expect(dropdownContainer2Child1).toBeFocused();

      // ArrowLeft should move focus back to the first child of the previous parent item (dropdown1)
      await componentsPage.page.keyboard.press('ArrowLeft');
      await expect(child1).toBeFocused();
    });

    await test.step('ArrowRight on open parent focuses first child', async () => {
      // child1 is currently in focus
      await componentsPage.page.keyboard.press('ArrowLeft');
      await expect(meetingsMenuItem).toBeFocused();
      await componentsPage.page.keyboard.press('ArrowDown');
      await expect(parentItem1).toBeFocused();
      await componentsPage.page.keyboard.press('ArrowRight');
      await expect(child1).toBeFocused();
    });
  });

  test('dropdown-to-flyout conversion on collapse', async ({ componentsPage }) => {
    const { sidenav, parentItem1, dropdownContainer1, toggleButton } = await setupDropdown(componentsPage, 'flexible');

    await test.step('open dropdown and select a child', async () => {
      await parentItem1.click();
      await expect(dropdownContainer1).toHaveCSS('display', 'flex');
      const child1 = dropdownContainer1.locator('mdc-navmenuitem').first();
      await child1.click();
      await expect(child1).toHaveAttribute('aria-current', 'page');
    });

    await test.step('collapsing converts dropdowns to flyout menupopover', async () => {
      await toggleButton.click();
      await expect(sidenav).not.toHaveAttribute('expanded');

      // Dropdown containers should be hidden
      await expect(dropdownContainer1).toHaveCSS('display', 'none');

      // Dynamic menupopover should be created
      const dynamicPopover = sidenav.locator('mdc-menupopover[triggerid="dropdown-trigger-1"][data-dynamic-popover]');
      await expect(dynamicPopover).toBeAttached();

      // Parent should show active styling (has active child)
      await expect(parentItem1).toHaveAttribute('active', '');
      await parentItem1.click();
      await expect(dynamicPopover).toBeVisible();

      await componentsPage.visualRegression.takeScreenshot('sidenavigation-dropdown-collapsed-flyout');
      await componentsPage.accessibility.checkForA11yViolations('sidenavigation-dropdown-collapsed-flyout');
    });

    await test.step('expanding restores dropdown mode', async () => {
      await toggleButton.click();
      await expect(sidenav).toHaveAttribute('expanded');

      // Dynamic menupopover should be removed
      const dynamicPopover = sidenav.locator('mdc-menupopover[triggerid="dropdown-trigger-1"][data-dynamic-popover]');
      await expect(dynamicPopover).not.toBeAttached();

      // Children should be back in the div[data-trigger]
      const childrenInContainer = dropdownContainer1.locator('mdc-navmenuitem');
      await expect(childrenInContainer).toHaveCount(3);
      const trigger = sidenav.locator('mdc-navmenuitem#dropdown-trigger-1');
      await trigger.click();
      await expect(dropdownContainer1).toHaveCSS('display', 'flex');
      await expect(dropdownContainer1.locator('mdc-navmenuitem').first()).toBeVisible();

      await componentsPage.visualRegression.takeScreenshot('sidenavigation-dropdown-re-expanded');
      await componentsPage.accessibility.checkForA11yViolations('sidenavigation-dropdown-re-expanded');
    });
  });
});
