import { ComponentsPage, test, expect } from '../../../config/playwright/setup';
import { KEYS } from '../../utils/keys';

import type MenuPopover from './menupopover.component';

type SetupOptions = {
  componentsPage: ComponentsPage;
  html: string;
};

const defaultHTML = `
    <div id="menupopover-test-wrapper">
      <mdc-button id="trigger-btn">Options</mdc-button>
      <mdc-menupopover triggerid="trigger-btn">
        <mdc-menuitem label="Profile"></mdc-menuitem>
        <mdc-menuitem label="Settings" disabled></mdc-menuitem>
        <mdc-menuitem label="Notifications"></mdc-menuitem>
        <mdc-menuitem label="Logout"></mdc-menuitem>
      </mdc-menupopover>
    </div>`;

const nestedHTML = `
  <div id="menupopover-test-wrapper">
    <mdc-button id="trigger-btn">Options</mdc-button>
    <mdc-menupopover triggerid="trigger-btn">
      <mdc-menuitem label="Profile"></mdc-menuitem>
      <mdc-menuitem id="submenu-trigger" label="Settings" arrow-position='trailing'></mdc-menuitem>
      <mdc-menupopover triggerid="submenu-trigger" placement="right-start">
        <mdc-menuitem label="Account"></mdc-menuitem>
        <mdc-menuitem label="Privacy"></mdc-menuitem>
        <mdc-menuitem label="Security" id="security-id" arrow-position='trailing'></mdc-menuitem>
        <mdc-menupopover triggerid="security-id" placement="right-start">
          <mdc-menuitem label="Change Password"></mdc-menuitem>
          <mdc-menuitem label="Two-Factor Authentication"></mdc-menuitem>
          <mdc-menuitem label="Security Questions"></mdc-menuitem>
        </mdc-menupopover>
        <mdc-menuitem label="Advanced" disabled></mdc-menuitem>
      </mdc-menupopover>
      <mdc-menuitem label="Notifications"></mdc-menuitem>
      <mdc-menuitem label="Logout" disabled></mdc-menuitem>
    </mdc-menupopover>
  </div>`;

const groupHTML = `
    <div id="menupopover-test-wrapper">
      <mdc-button id="trigger-btn">Options</mdc-button>
      <mdc-menupopover triggerid="trigger-btn">
        <mdc-menuitem label="Profile"></mdc-menuitem>
        <mdc-divider></mdc-divider>
        <mdc-menusection headerText="Preferences">
          <mdc-menuitemcheckbox label="Enable feature" aria-checked="false"></mdc-menuitemcheckbox>
          <mdc-menuitemcheckbox label="Beta mode" aria-checked="true"></mdc-menuitemcheckbox>
          <mdc-menuitemradio name="theme" label="Light" aria-checked="true"></mdc-menuitemradio>
          <mdc-menuitemradio name="theme" label="Dark" aria-checked="false"></mdc-menuitemradio>
          <mdc-menuitemradio name="theme" label="System" aria-checked="false"></mdc-menuitemradio>
        </mdc-menusection>
        <mdc-menuitem label="Notifications"></mdc-menuitem>
      </mdc-menupopover>
    </div>`;

const menuItemSelector = '[role="menuitem"]';

const setup = async (args: SetupOptions) => {
  const { componentsPage, html } = args;

  await componentsPage.mount({ html, clearDocument: true });

  const wrapper = componentsPage.page.locator('#menupopover-test-wrapper');
  const triggerElement = wrapper.locator('#trigger-btn');
  await triggerElement.waitFor();
  return { wrapper, triggerElement };
};

// Helper to open the popover using keyboard and assert first item focus
const openPopoverWithKeyboard = async (
  componentsPage: ComponentsPage,
  triggerElement: ReturnType<typeof componentsPage.page.locator>,
  menupopover: ReturnType<typeof triggerElement.locator>,
) => {
  await componentsPage.actionability.pressTab();
  await expect(triggerElement).toBeFocused();
  await componentsPage.page.keyboard.press('Enter');
  await expect(menupopover).toBeVisible();
  const firstItem = menupopover.locator(menuItemSelector).first();
  await expect(firstItem).toBeFocused();
};

// Helper to open the nested submenu with keyboard
const openSubmenuWithKeyboard = async (
  componentsPage: ComponentsPage,
  triggerElement: ReturnType<typeof componentsPage.page.locator>,
  menupopover: ReturnType<typeof triggerElement.locator>,
) => {
  const submenu = menupopover.locator('mdc-menupopover[triggerid="submenu-trigger"]');
  await openPopoverWithKeyboard(componentsPage, triggerElement, menupopover);
  const submenuItems = menupopover.locator(menuItemSelector);
  await componentsPage.page.keyboard.press('ArrowDown');
  const submenuTrigger = submenuItems.nth(1);
  await expect(submenuTrigger).toBeFocused(); // trigger for submenu
  await expect(submenuTrigger).toHaveAttribute('aria-haspopup', 'menu');
  await expect(submenuTrigger).toHaveAttribute('aria-expanded', 'false');
  await componentsPage.page.keyboard.press('ArrowRight');
  await expect(submenu).toBeVisible();
  await expect(submenuTrigger).toHaveAttribute('aria-expanded', 'true');
  const firstSubItem = submenu.locator('[role="menuitem"]').first();
  await expect(firstSubItem).toBeFocused();
};

test.use({ viewport: { width: 600, height: 400 } });
test('mdc-menupopover', async ({ componentsPage }) => {
  /**
   * ATTRIBUTES
   */
  await test.step('attributes', async () => {
    const { wrapper, triggerElement } = await setup({ componentsPage, html: defaultHTML });
    const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');

    await test.step('triggerElement', async () => {
      await expect(menupopover).toHaveAttribute('triggerid', 'trigger-btn');
      await expect(triggerElement).toHaveAttribute('id', 'trigger-btn');
      await expect(triggerElement).toHaveAttribute('aria-haspopup', 'menu');
      await expect(triggerElement).toHaveAttribute('aria-expanded', 'false');
      await triggerElement.click();
      await expect(menupopover).toBeVisible();
      await expect(triggerElement).toHaveAttribute('aria-expanded', 'true');
    });

    await test.step('default attributes', async () => {
      await expect(menupopover).toHaveAttribute('role', 'menu');
      await expect(menupopover).toHaveAttribute('aria-orientation', 'vertical');
      await expect(menupopover).toHaveAttribute('focus-trap', '');
      await expect(menupopover).toHaveAttribute('focus-back-to-trigger', '');
      await expect(menupopover).toHaveAttribute('hide-on-escape', '');
      await expect(menupopover).toHaveAttribute('hide-on-outside-click', '');
      await expect(menupopover).not.toHaveAttribute('show-arrow');
      await expect(menupopover).toHaveAttribute('interactive', '');
    });

    await test.step('placement', async () => {
      await expect(menupopover).toHaveAttribute('placement', 'bottom-start');
      await componentsPage.setAttributes(menupopover, { placement: 'right-start' });
      await expect(menupopover).toHaveAttribute('placement', 'right-start');
    });
  });

  /**
   * ACCESSIBILITY
   */
  await test.step('accessibility', async () => {
    await componentsPage.accessibility.checkForA11yViolations('menupopover-default');
  });

  /**
   * VISUAL REGRESSION
   */
  await test.step('visual-regression', async () => {
    const { wrapper, triggerElement } = await setup({ componentsPage, html: nestedHTML });
    const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');
    const submenu = menupopover.locator('mdc-menupopover[triggerid="submenu-trigger"]');
    const nestedSubmenu = submenu.locator('mdc-menupopover[triggerid="security-id"]');
    const submenuItems = submenu.locator(menuItemSelector);
    const nestedSubmenuItems = nestedSubmenu.locator(menuItemSelector);

    await test.step('Opening all nested submenus', async () => {
      // Open the main popover
      await openPopoverWithKeyboard(componentsPage, triggerElement, menupopover);
      await componentsPage.page.keyboard.press('ArrowDown'); // Navigate to Settings
      await componentsPage.visualRegression.takeScreenshot('mdc-menupopver-open');
      await componentsPage.page.keyboard.press('Enter');
      await expect(submenu).toBeVisible();
      await expect(submenuItems.first()).toBeFocused();
      await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [submenuItems.nth(1), submenuItems.nth(2)]);
      await componentsPage.visualRegression.takeScreenshot('mdc-menupopover-submenu-open');
      await componentsPage.page.keyboard.press('Enter');
      await expect(nestedSubmenu).toBeVisible();
      await expect(nestedSubmenuItems.first()).toBeFocused();
      await componentsPage.visualRegression.takeScreenshot('mdc-menupopover-nested-submenu-open');
    });
    await componentsPage.page.keyboard.press('Escape'); // Close nested submenu
    await componentsPage.visualRegression.takeScreenshot('mdc-menupopover-submenu-open');
    await componentsPage.page.keyboard.press('Escape'); // Close submenu
    await componentsPage.visualRegression.takeScreenshot('mdc-menupopver-open');

    // Test: should truncate menuitem text when overflowing
    await test.step('should truncate menuitem text when overflowing', async () => {
      await componentsPage.mount({
        html: `
          <div style="width: 800px;">
            <mdc-button id="trigger-btn">Options</mdc-button>
            <mdc-menupopover triggerid="trigger-btn">
              <mdc-menuitem label="Short"></mdc-menuitem>
              <mdc-menuitem label="This is a very long menuitem label that should be truncated when it overflows the container" id="long-menuitem" arrow-position="trailing"></mdc-menuitem>
              <mdc-menuitem label="Another Short"></mdc-menuitem>
            </mdc-menupopover>
          </div>
        `,
        clearDocument: true,
      });

      const trigger = componentsPage.page.locator('#trigger-btn');
      const menupopover = componentsPage.page.locator('mdc-menupopover[triggerid="trigger-btn"]');
      // Override CSS variable to force small width for truncation
      await componentsPage.page.evaluate(() => {
        const popover = document.querySelector('mdc-menupopover');
        if (popover) {
          (popover as HTMLElement).style.setProperty('--mdc-popover-max-width', '300px');
        }
      });
      await trigger.click();
      await expect(menupopover).toBeVisible();
      await componentsPage.visualRegression.takeScreenshot('mdc-menupopover-truncate-overflowing-text');
    });

    await test.step('should scroll the menu-popover correctly when the popover-content has a max-height', async () => {
      await setup({
        componentsPage,
        html: `<div id="menupopover-test-wrapper">
            <mdc-button id="trigger-btn">Options</mdc-button>
            <mdc-menupopover triggerid="trigger-btn">
              <mdc-menuitem label="Profile"></mdc-menuitem>
              <mdc-menuitem label="Settings"></mdc-menuitem>
              <mdc-menuitem label="Notifications"></mdc-menuitem>
              <mdc-menuitem label="Logout"></mdc-menuitem>
              <mdc-menuitem label="Profile"></mdc-menuitem>
              <mdc-menuitem label="Settings"></mdc-menuitem>
              <mdc-menuitem label="Notifications"></mdc-menuitem>
              <mdc-menuitem label="Logout"></mdc-menuitem>
              <mdc-menuitem label="Profile"></mdc-menuitem>
              <mdc-menuitem label="Settings"></mdc-menuitem>
              <mdc-menuitem label="Notifications"></mdc-menuitem>
              <mdc-menuitem label="Logout"></mdc-menuitem>
            </mdc-menupopover>
            <style>
              mdc-menupopover::part(popover-content) {
                max-height: 10rem;
                overflow-y: auto;
              }
            </style>
          </div>`,
      });

      await componentsPage.actionability.pressTab();
      await expect(triggerElement).toBeFocused();
      await componentsPage.page.keyboard.press('Enter');
      await expect(menupopover).toBeVisible();
      const firstItem = menupopover.locator(menuItemSelector).first();
      await expect(firstItem).toBeFocused();
      await expect(firstItem).toBeVisible();
      // Press ArrowDown multiple times to scroll through the menu items
      for (let i = 0; i < 8; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        await componentsPage.page.keyboard.press('ArrowDown');
      }
      await componentsPage.visualRegression.takeScreenshot('mdc-menupopover-scrolling');
    });
  });

  /**
   * USER INTERACTIONS
   */
  await test.step('user interactions', async () => {
    // Opening the MenuPopover
    await test.step('Opening the MenuPopover', async () => {
      const { wrapper, triggerElement } = await setup({ componentsPage, html: defaultHTML });
      const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');

      await test.step('Clicking disabled trigger does nothing', async () => {
        await componentsPage.page.evaluate(() => {
          const btn = document.getElementById('trigger-btn');
          if (btn) btn.setAttribute('disabled', 'true');
        });
        await expect(triggerElement).toBeDisabled();
      });

      await test.step('Open the popover using mouse', async () => {
        await componentsPage.page.evaluate(() => {
          const btn = document.getElementById('trigger-btn');
          if (btn) btn.removeAttribute('disabled');
        });
        await expect(triggerElement).not.toBeDisabled();
      });

      await test.step('Open the popover using keyboard and focus moves to first menuitem', async () => {
        await setup({ componentsPage, html: defaultHTML });
        await openPopoverWithKeyboard(componentsPage, triggerElement, menupopover);
      });
    });

    // Closing the MenuPopover
    await test.step('Closing the MenuPopover', async () => {
      const { wrapper, triggerElement } = await setup({ componentsPage, html: defaultHTML });
      const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');

      await test.step('Close the popover by clicking outside', async () => {
        await triggerElement.click();
        await expect(menupopover).toBeVisible();
        await componentsPage.page.mouse.click(0, 0);
        await expect(menupopover).not.toBeVisible();
      });

      await test.step('Close the popover by clicking the trigger again', async () => {
        await triggerElement.click();
        await expect(menupopover).toBeVisible();
        await triggerElement.click();
        await expect(menupopover).not.toBeVisible();
      });

      await test.step('Close the popover using Escape key', async () => {
        await setup({ componentsPage, html: defaultHTML });
        await componentsPage.actionability.pressTab();
        await expect(triggerElement).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');
        await expect(menupopover).toBeVisible();
        await componentsPage.page.keyboard.press('Escape');
        await expect(menupopover).not.toBeVisible();
        await expect(triggerElement).toBeFocused();
      });
    });

    // Selecting menuitems
    await test.step('Selecting menuitems', async () => {
      const { wrapper, triggerElement } = await setup({ componentsPage, html: defaultHTML });
      const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');

      await test.step('Select menuitem with mouse', async () => {
        await triggerElement.click();
        await expect(menupopover).toBeVisible();
        // Select Logout (index 3, skips Settings which is disabled)
        const submenuItem = menupopover.locator(menuItemSelector).nth(3);
        const waitForClick = await componentsPage.waitForEvent(submenuItem, 'click');
        const waitForAction = await componentsPage.waitForEvent(menupopover, 'action');
        await submenuItem.click();
        await expect(waitForClick).toEventEmitted();
        await expect(waitForAction).toEventEmitted();
        await expect(menupopover).not.toBeVisible();
      });

      await test.step('Select menuitem with keyboard (Enter)', async () => {
        await setup({ componentsPage, html: defaultHTML });
        await openPopoverWithKeyboard(componentsPage, triggerElement, menupopover);
        const submenuItems = menupopover.locator(menuItemSelector);
        const waitForClick = await componentsPage.waitForEvent(submenuItems.nth(3), 'click');
        const waitForAction = await componentsPage.waitForEvent(menupopover, 'action');
        // ArrowDown: Profile -> Settings (disabled, skip to Notifications)
        await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [submenuItems.nth(2), submenuItems.nth(3)]);
        await componentsPage.page.keyboard.press('Enter');
        await expect(waitForClick).toEventEmitted();
        await expect(waitForAction).toEventEmitted();
        await expect(menupopover).not.toBeVisible();
        await expect(triggerElement).toBeFocused();
      });

      await test.step('Select menuitem with keyboard (Space)', async () => {
        await setup({ componentsPage, html: defaultHTML });
        await openPopoverWithKeyboard(componentsPage, triggerElement, menupopover);
        const submenuItems = menupopover.locator(menuItemSelector);
        const waitForClick = await componentsPage.waitForEvent(submenuItems.nth(3), 'click');
        const waitForAction = await componentsPage.waitForEvent(menupopover, 'action');
        // ArrowDown: Profile -> Settings (disabled, skip to Notifications)
        await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [submenuItems.nth(2), submenuItems.nth(3)]);
        await componentsPage.page.keyboard.press('Space');
        await expect(waitForClick).toEventEmitted();
        await expect(waitForAction).toEventEmitted();
        await expect(menupopover).not.toBeVisible();
        await expect(triggerElement).toBeFocused();
      });

      await test.step('Attempt to select disabled menuitem (mouse)', async () => {
        await triggerElement.click();
        await expect(menupopover).toBeVisible();
        const submenuItem = menupopover.locator(menuItemSelector).nth(1);
        await expect(submenuItem).toBeDisabled();
        await expect(menupopover).toBeVisible();
      });

      await test.step('Attempt to select disabled menuitem (keyboard)', async () => {
        await setup({ componentsPage, html: defaultHTML });
        await openPopoverWithKeyboard(componentsPage, triggerElement, menupopover);
        const submenuItems = menupopover.locator(menuItemSelector);
        await expect(submenuItems.first()).toBeFocused();
        // ArrowDown: Profile -> Settings (disabled, skip to Notifications)
        await componentsPage.page.keyboard.press('ArrowDown');
        await expect(menupopover.locator(menuItemSelector).nth(2)).toBeFocused();
        // ArrowUp: Notifications -> Settings (disabled, skip to Profile)
        await componentsPage.page.keyboard.press('ArrowUp');
        await expect(menupopover.locator(menuItemSelector).nth(0)).toBeFocused();
      });
    });

    // Keyboard Navigation
    await test.step('Keyboard Navigation', async () => {
      const { wrapper, triggerElement } = await setup({ componentsPage, html: defaultHTML });
      const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');

      await test.step('Navigate menuitems using Home key', async () => {
        await setup({ componentsPage, html: defaultHTML });
        await componentsPage.actionability.pressTab();
        await expect(triggerElement).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');
        await expect(menupopover).toBeVisible();
        const submenuItems = menupopover.locator(menuItemSelector);
        await expect(submenuItems.first()).toBeFocused();
        await componentsPage.page.keyboard.press('ArrowDown');
        await expect(submenuItems.nth(2)).toBeFocused();
        await componentsPage.page.keyboard.press('Home');
        await expect(submenuItems.first()).toBeFocused();
      });

      await test.step('Navigate menuitems using End key', async () => {
        await setup({ componentsPage, html: defaultHTML });
        await componentsPage.actionability.pressTab();
        await expect(triggerElement).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');
        await expect(menupopover).toBeVisible();
        const submenuItems = menupopover.locator(menuItemSelector);
        await expect(submenuItems.first()).toBeFocused();
        await componentsPage.page.keyboard.press('End');
        await expect(submenuItems.last()).toBeFocused();
      });

      await test.step('Move focus up and down using ArrowDown & ArrowUp key and loop focus', async () => {
        await setup({ componentsPage, html: defaultHTML });
        await componentsPage.actionability.pressTab();
        await expect(triggerElement).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');
        await expect(menupopover).toBeVisible();
        // Should skip Settings (disabled) and land on Notifications
        const submenuItems = menupopover.locator(menuItemSelector);
        await expect(submenuItems.first()).toBeFocused();
        await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [
          submenuItems.nth(2),
          submenuItems.last(),
          submenuItems.first(),
        ]);
        await componentsPage.actionability.pressAndCheckFocus('ArrowUp', [
          submenuItems.last(),
          submenuItems.nth(2),
          submenuItems.first(),
          submenuItems.last(),
        ]);
      });

      // Focus trap on menupopover
      await test.step('Focus trap and separators', async () => {
        await setup({ componentsPage, html: defaultHTML });
        await componentsPage.actionability.pressTab();
        await expect(triggerElement).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');
        await expect(menupopover).toBeVisible();
        const submenuItems = menupopover.locator(menuItemSelector);
        await expect(submenuItems.first()).toBeFocused();
        await componentsPage.actionability.pressTab();
        await expect(submenuItems.first()).toBeFocused();
        await expect(menupopover).toBeVisible();
      });
    });

    // Nested submenu interaction
    await test.step('Nested submenu interaction', async () => {
      const { wrapper, triggerElement } = await setup({ componentsPage, html: nestedHTML });
      const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');
      const submenu = menupopover.locator('mdc-menupopover[triggerid="submenu-trigger"]');

      await test.step('Open nested submenu with mouse', async () => {
        await triggerElement.click();
        await expect(menupopover).toBeVisible();
        const settingsItem = menupopover.locator('#submenu-trigger');
        await settingsItem.click();
        await expect(submenu).toBeVisible();
      });

      await test.step('Open nested submenu using keyboard', async () => {
        await setup({ componentsPage, html: nestedHTML });
        await openSubmenuWithKeyboard(componentsPage, triggerElement, menupopover);
      });

      await test.step('Navigate back from nested submenu using keyboard', async () => {
        await setup({ componentsPage, html: nestedHTML });
        await openSubmenuWithKeyboard(componentsPage, triggerElement, menupopover);
        await componentsPage.page.keyboard.press('ArrowLeft');
        await expect(submenu).not.toBeVisible();
        const submenuTrigger = menupopover.locator('#submenu-trigger');
        await expect(submenuTrigger).toHaveAttribute('aria-expanded', 'false');
        await expect(submenuTrigger).toBeFocused();
      });

      await test.step('Selecting a nested menuitem using keyboard', async () => {
        await setup({ componentsPage, html: nestedHTML });
        await openSubmenuWithKeyboard(componentsPage, triggerElement, menupopover);
        await componentsPage.page.keyboard.press('Enter');
        await expect(submenu).not.toBeVisible();
        await expect(menupopover).not.toBeVisible();
        await expect(triggerElement).toBeFocused();
      });

      await test.step('Selecting a nested menuitem using mouse', async () => {
        await triggerElement.click();
        const settingsItem = menupopover.locator('#submenu-trigger');
        await settingsItem.click();
        await expect(submenu).toBeVisible();
        const firstSubItem = submenu.locator('[role="menuitem"]').first();
        await firstSubItem.click();
        await expect(submenu).not.toBeVisible();
        await expect(menupopover).not.toBeVisible();
      });

      await test.step('Escape key closes nested submenus step-by-step', async () => {
        await setup({ componentsPage, html: nestedHTML });
        await openSubmenuWithKeyboard(componentsPage, triggerElement, menupopover);
        await componentsPage.page.keyboard.press('Escape');
        await expect(submenu).not.toBeVisible();
        await expect(menupopover.locator('#submenu-trigger')).toBeFocused();
        await componentsPage.page.keyboard.press('Escape');
        await expect(menupopover).not.toBeVisible();
        await expect(triggerElement).toBeFocused();
      });

      await test.step('Close nested submenus by clicking outside', async () => {
        await setup({ componentsPage, html: nestedHTML });
        await openSubmenuWithKeyboard(componentsPage, triggerElement, menupopover);
        const securityItem = submenu.locator('#security-id');
        await securityItem.click();
        const nestedSubmenu = submenu.locator('mdc-menupopover[triggerid="security-id"]');
        await expect(nestedSubmenu).toBeVisible();
        // Click outside, all menus should close
        await componentsPage.page.mouse.click(500, 100);
        await expect(nestedSubmenu).not.toBeVisible();
        await expect(submenu).not.toBeVisible();
        await expect(menupopover).not.toBeVisible();
      });

      await test.step('Close all children submenu and open the parent submenu using mouse', async () => {
        const { wrapper, triggerElement } = await setup({
          componentsPage,
          html: `
          <div id="menupopover-test-wrapper">
            <mdc-button id="trigger-btn">File</mdc-button>
            <mdc-menupopover triggerid="trigger-btn" backdrop>
              <mdc-menuitem label="New" id="new-menu-trigger" arrow-position="trailing"></mdc-menuitem>
              <mdc-menupopover triggerid="new-menu-trigger" placement="right-start">
                <mdc-menuitem label="New Document"></mdc-menuitem>
              <mdc-menuitem label="New Folder"></mdc-menuitem>
              <mdc-menuitem label="New Window"></mdc-menuitem>
            </mdc-menupopover>
            <mdc-menuitem label="Open"></mdc-menuitem>
            <mdc-menuitem label="Save"></mdc-menuitem>
            <mdc-menuitem label="Save As" id="save-as-menu-trigger" arrow-position="trailing"></mdc-menuitem>
            <mdc-menupopover triggerid="save-as-menu-trigger" placement="right-start">
              <mdc-menuitem label="Multiple Folders"></mdc-menuitem>
              <mdc-menuitem label="Location"></mdc-menuitem>
              <mdc-menuitem label="Auto Save"></mdc-menuitem>
            </mdc-menupopover>
            <mdc-menuitem id="save-all" label="Save All"></mdc-menuitem>
          </mdc-menupopover>
          </div>
        `,
        });

        const newMenuPopover = wrapper.locator('mdc-menupopover[triggerid="new-menu-trigger"]');
        const saveAsMenuPopover = wrapper.locator('mdc-menupopover[triggerid="save-as-menu-trigger"]');

        await triggerElement.click();
        await expect(wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]')).toBeVisible();
        await wrapper.locator('#new-menu-trigger').click();
        await expect(newMenuPopover).toBeVisible();
        await wrapper.locator('#save-as-menu-trigger').click();
        await expect(saveAsMenuPopover).toBeVisible();
        await expect(newMenuPopover).not.toBeVisible();
        await wrapper.locator('#save-all').click();
        await expect(saveAsMenuPopover).not.toBeVisible();
        await expect(newMenuPopover).not.toBeVisible();
        await expect(wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]')).not.toBeVisible();
        await expect(wrapper.locator('#trigger-btn')).toBeFocused();
      });
    });

    await test.step('Disabled menuitem with submenu ignores click and keyboard interactions', async () => {
      const html = `
        <div id="menupopover-test-wrapper">
          <mdc-button id="trigger-btn">Options</mdc-button>
          <mdc-menupopover triggerid="trigger-btn">
            <mdc-menuitem label="Profile"></mdc-menuitem>
            <mdc-menuitem id="disabled-submenu-trigger" label="Settings" disabled arrow-position="trailing"></mdc-menuitem>
            <mdc-menupopover triggerid="disabled-submenu-trigger" placement="right-start">
              <mdc-menuitem label="Account"></mdc-menuitem>
            </mdc-menupopover>
            <mdc-menuitem label="Logout"></mdc-menuitem>
          </mdc-menupopover>
        </div>
      `;

      // Click interaction
      const { wrapper, triggerElement } = await setup({ componentsPage, html });
      const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');
      const disabledTrigger = menupopover.locator('#disabled-submenu-trigger');
      const disabledSubmenu = menupopover.locator('mdc-menupopover[triggerid="disabled-submenu-trigger"]');

      await triggerElement.click();
      await expect(menupopover).toBeVisible();
      await expect(disabledTrigger).toBeDisabled();
      await disabledTrigger.click({ force: true });
      await expect(disabledSubmenu).not.toBeVisible();
      await expect(menupopover).toBeVisible();
    });

    await test.step('Soft-disabled menuitem with submenu ignores click and keyboard interactions', async () => {
      const html = `
        <div id="menupopover-test-wrapper">
          <mdc-button id="trigger-btn">Options</mdc-button>
          <mdc-menupopover triggerid="trigger-btn">
            <mdc-menuitem label="Profile"></mdc-menuitem>
            <mdc-menuitem id="soft-disabled-submenu-trigger" label="Settings" soft-disabled arrow-position="trailing"></mdc-menuitem>
            <mdc-menupopover triggerid="soft-disabled-submenu-trigger" placement="right-start">
              <mdc-menuitem label="Account"></mdc-menuitem>
            </mdc-menupopover>
            <mdc-menuitem label="Logout"></mdc-menuitem>
          </mdc-menupopover>
        </div>
      `;

      // Click interaction
      const { wrapper, triggerElement } = await setup({ componentsPage, html });
      const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');
      const softDisabledTrigger = menupopover.locator('#soft-disabled-submenu-trigger');
      const softDisabledSubmenu = menupopover.locator('mdc-menupopover[triggerid="soft-disabled-submenu-trigger"]');

      await triggerElement.click();
      await expect(menupopover).toBeVisible();
      await expect(softDisabledTrigger).toHaveAttribute('aria-disabled', 'true');
      await softDisabledTrigger.click({ force: true });
      await expect(softDisabledSubmenu).not.toBeVisible();
      await expect(menupopover).toBeVisible();

      // Keyboard interaction
      const { wrapper: keyboardWrapper, triggerElement: keyboardTrigger } = await setup({ componentsPage, html });
      const keyboardPopover = keyboardWrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');
      const keyboardTriggerItem = keyboardPopover.locator('#soft-disabled-submenu-trigger');
      const keyboardSubmenu = keyboardPopover.locator('mdc-menupopover[triggerid="soft-disabled-submenu-trigger"]');

      await openPopoverWithKeyboard(componentsPage, keyboardTrigger, keyboardPopover);
      await keyboardTriggerItem.focus();
      await expect(keyboardTriggerItem).toBeFocused();

      await componentsPage.page.keyboard.press('ArrowRight');
      await expect(keyboardSubmenu).not.toBeVisible();

      await componentsPage.page.keyboard.press('Enter');
      await expect(keyboardSubmenu).not.toBeVisible();
    });

    await test.step('Backdrop attribute with hide on outside click', async () => {
      await componentsPage.mount({
        html: `
          <div style="display: flex; flex-direction: row; gap: 10px">
            <mdc-button id="trigger-1">Trigger 1 Button</mdc-button>
            <mdc-menupopover id="first-menupopover" triggerID="trigger-1">
              <mdc-menuitem label="Menu 1">
            </mdc-menupopover>
            
            <mdc-button id="trigger-2">Trigger 2 Button</mdc-button>
            <mdc-menupopover id="second-menupopover" triggerID="trigger-2"><mdc-menuitem label="Menu 2"></mdc-menuitem></mdc-menupopover>
          </div>
        `,
        clearDocument: true,
      });
      const trigger1 = componentsPage.page.locator('#trigger-1');
      const popover1 = componentsPage.page.locator('#first-menupopover');
      const trigger2 = componentsPage.page.locator('#trigger-2');
      const popover2 = componentsPage.page.locator('#second-menupopover');

      await expect(popover1).not.toBeVisible();
      await trigger1.click();
      await expect(popover1).toBeVisible();
      await trigger2.click({ force: true });
      await expect(popover2).not.toBeVisible();
      await expect(popover1).not.toBeVisible();
      await trigger2.click();
      await expect(popover2).toBeVisible();
    });

    await test.step('Backdrop click stops event propagation', async () => {
      await componentsPage.mount({
        html: `
          <div style="display: flex; flex-direction: row; gap: 10px">
            <mdc-button id="trigger-1">Trigger 1 Button</mdc-button>
            <mdc-menupopover id="first-menupopover" triggerID="trigger-1">
              <mdc-menuitem label="Menu 1"></mdc-menuitem>
            </mdc-menupopover>
            <mdc-button id="trigger-2">Trigger 2 Button</mdc-button>
            <mdc-menupopover id="second-menupopover" triggerID="trigger-2">
              <mdc-menuitem label="Menu 2"></mdc-menuitem>
            </mdc-menupopover>
          </div>
        `,
        clearDocument: true,
      });
      const trigger1 = componentsPage.page.locator('#trigger-1');
      const menuPopover1 = componentsPage.page.locator('#first-menupopover');
      const trigger2 = componentsPage.page.locator('#trigger-2');
      const menuPopover2 = componentsPage.page.locator('#second-menupopover');

      await trigger1.click();
      await expect(menuPopover1).toBeVisible();

      // Force-clicking trigger-2 through the auto-set backdrop should close menuPopover1
      // but NOT open menuPopover2, because the backdrop click stops event propagation
      await trigger2.click({ force: true });
      await expect(menuPopover1).not.toBeVisible();
      await expect(menuPopover2).not.toBeVisible();

      // After the backdrop is gone, clicking trigger-2 normally does open menuPopover2
      await trigger2.click();
      await expect(menuPopover2).toBeVisible();
    });

    await test.step('Outside click without backdrop does not stop event propagation', async () => {
      await componentsPage.mount({
        html: `
          <div style="display: flex; flex-direction: row; gap: 10px">
            <mdc-menuitem id="trigger-1" label="Trigger 1"></mdc-menuitem>
            <mdc-menupopover id="first-menupopover" triggerID="trigger-1">
              <mdc-menuitem id="submenu-trigger" label="Settings" arrow-position="trailing"></mdc-menuitem>
              <mdc-menupopover triggerid="submenu-trigger" placement="right-start">
                <mdc-menuitem label="Account"></mdc-menuitem>
              </mdc-menupopover>
            </mdc-menupopover>
          </div>
        `,
        clearDocument: true,
      });
      const trigger1 = componentsPage.page.locator('#trigger-1');
      const menuPopover1 = componentsPage.page.locator('#first-menupopover');
      const submenu = menuPopover1.locator('mdc-menupopover[triggerid="submenu-trigger"]');

      await trigger1.click();
      await expect(menuPopover1).toBeVisible();

      // Open the submenu (triggered by a menuitem, so no backdrop is auto-set)
      const submenuTrigger = menuPopover1.locator('#submenu-trigger');
      await submenuTrigger.click();
      await expect(submenu).toBeVisible();

      // Clicking outside the submenu (not on a backdrop) closes the submenu
      // and event propagation continues — the parent menupopover remains visible
      await componentsPage.page.mouse.click(200, 300);
      await expect(submenu).not.toBeVisible();
      await expect(menuPopover1).not.toBeVisible();
    });

    // Group: Menuitem types: checkbox and radio (with grouped navigation)
    await test.step('Menuitem types: checkbox and radio', async () => {
      const { wrapper, triggerElement } = await setup({ componentsPage, html: groupHTML });
      const menupopover = wrapper.locator('mdc-menupopover[triggerid="trigger-btn"]');

      // Grouped menuitems navigation
      await test.step('Grouped menuitems navigation using keyboard', async () => {
        await setup({ componentsPage, html: groupHTML });
        await componentsPage.actionability.pressTab();
        await expect(triggerElement).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');
        await expect(menupopover).toBeVisible();
        await expect(menupopover.locator('[label="Profile"]')).toBeFocused();
        // await componentsPage.page.keyboard.press('ArrowDown');
        const checkboxes = menupopover.locator('[role="menuitemcheckbox"]');
        await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [checkboxes.first(), checkboxes.last()]);
        const radios = menupopover.locator('[role="menuitemradio"]');
        await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [
          radios.first(),
          radios.nth(1),
          radios.last(),
        ]);
        await componentsPage.page.keyboard.press('ArrowDown');
        const notifications = menupopover.locator('[label="Notifications"]');
        await expect(notifications).toBeFocused();
        await componentsPage.actionability.pressAndCheckFocus('ArrowUp', [
          radios.last(),
          radios.nth(1),
          radios.first(),
        ]);
        await componentsPage.actionability.pressAndCheckFocus('ArrowUp', [checkboxes.last(), checkboxes.first()]);
      });

      // Checkbox
      await test.step('Toggle menuitemcheckbox using keyboard', async () => {
        await setup({ componentsPage, html: groupHTML });
        await componentsPage.actionability.pressTab();
        await expect(triggerElement).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');
        await expect(menupopover).toBeVisible();
        await expect(menupopover.locator('[label="Profile"]')).toBeFocused();
        await componentsPage.page.keyboard.press('ArrowDown');
        const checkboxes = menupopover.locator('[role="menuitemcheckbox"]');
        await expect(checkboxes.first()).toBeFocused();
        const waitForChangeAfterSpace = await componentsPage.waitForEvent(menupopover, 'change');
        await componentsPage.page.keyboard.press('Space');

        await expect(checkboxes.first()).toHaveAttribute('aria-checked', 'true');
        await expect(waitForChangeAfterSpace).toEventEmitted();
        // menu remain visible after checkbox toggle with space
        await expect(menupopover).toBeVisible();
        const waitForChangeAfterEnter = await componentsPage.waitForEvent(menupopover, 'change');
        await componentsPage.page.keyboard.press('Enter');
        await expect(checkboxes.first()).toHaveAttribute('aria-checked', 'false');
        await expect(waitForChangeAfterEnter).toEventEmitted();
        // menu closes after checkbox toggle with Enter
        await expect(menupopover).not.toBeVisible();
      });

      // Radio
      await test.step('Select one menuitemradio from a group using keyboard', async () => {
        await setup({ componentsPage, html: groupHTML });
        await componentsPage.actionability.pressTab();
        await expect(triggerElement).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');
        await expect(menupopover).toBeVisible();
        await expect(menupopover.locator('[label="Profile"]')).toBeFocused();
        const checkboxes = menupopover.locator('[role="menuitemcheckbox"]');
        await componentsPage.actionability.pressAndCheckFocus('ArrowDown', [checkboxes.first(), checkboxes.last()]);
        await componentsPage.page.keyboard.press('ArrowDown');
        const radios = menupopover.locator('[role="menuitemradio"]');
        await expect(radios.nth(0)).toBeFocused();
        await componentsPage.page.keyboard.press('ArrowDown');
        await expect(radios.nth(1)).toBeFocused();
        const waitForChangeAfterSpace = await componentsPage.waitForEvent(menupopover, 'change');
        await componentsPage.page.keyboard.press('Space');
        await expect(waitForChangeAfterSpace).toEventEmitted();
        // menu remain visible after checkbox toggle with space
        await expect(menupopover).toBeVisible();
        await expect(radios.nth(1)).toHaveAttribute('aria-checked', 'true');
        await expect(radios.nth(0)).toHaveAttribute('aria-checked', 'false');
        await expect(radios.nth(2)).toHaveAttribute('aria-checked', 'false');
        await componentsPage.page.keyboard.press('ArrowDown');
        await expect(radios.nth(2)).toBeFocused();
        const waitForChangeAfterEnter = await componentsPage.waitForEvent(menupopover, 'change');
        await componentsPage.page.keyboard.press('Enter');
        await expect(waitForChangeAfterEnter).toEventEmitted();
        await expect(radios.nth(1)).toHaveAttribute('aria-checked', 'false');
        await expect(radios.nth(0)).toHaveAttribute('aria-checked', 'false');
        await expect(radios.nth(2)).toHaveAttribute('aria-checked', 'true');
        // menu remain visible after checkbox toggle with space
        await expect(menupopover).not.toBeVisible();
      });
    });

    await test.step('spatial navigation', async () => {
      const { keyboard } = componentsPage.page;

      await test.step('nested menu opening and closing', async () => {
        const { triggerElement } = await setup({ componentsPage, html: nestedHTML });
        await componentsPage.wrapElement({ wrapperTagName: 'mdc-spatialnavigationprovider' });

        const menuPopover1 = componentsPage.page.locator('mdc-menupopover[triggerid="trigger-btn"]');
        const menuPopover2 = componentsPage.page.locator('mdc-menupopover[triggerid="submenu-trigger"]');
        const menuPopover3 = componentsPage.page.locator('mdc-menupopover[triggerid="security-id"]');

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(triggerElement).toBeFocused();

        await keyboard.press(KEYS.ENTER);
        await expect(menuPopover1).toBeVisible();
        await expect(menuPopover2).not.toBeVisible();
        await expect(menuPopover3).not.toBeVisible();

        await keyboard.press(KEYS.ARROW_DOWN);
        await keyboard.press(KEYS.ENTER);
        await expect(menuPopover1).toBeVisible();
        await expect(menuPopover2).toBeVisible();
        await expect(menuPopover3).not.toBeVisible();

        await keyboard.press(KEYS.ARROW_DOWN);
        await keyboard.press(KEYS.ARROW_DOWN);
        await keyboard.press(KEYS.ENTER);
        await expect(menuPopover1).toBeVisible();
        await expect(menuPopover2).toBeVisible();
        await expect(menuPopover3).toBeVisible();

        await keyboard.press(KEYS.ESCAPE);
        await expect(menuPopover1).toBeVisible();
        await expect(menuPopover2).toBeVisible();
        await expect(menuPopover3).not.toBeVisible();

        await keyboard.press(KEYS.ESCAPE);
        await expect(menuPopover1).toBeVisible();
        await expect(menuPopover2).not.toBeVisible();
        await expect(menuPopover3).not.toBeVisible();

        await keyboard.press(KEYS.ESCAPE);
        await expect(menuPopover1).not.toBeVisible();
        await expect(menuPopover2).not.toBeVisible();
        await expect(menuPopover3).not.toBeVisible();
      });

      await test.step('nested menu opening and closing', async () => {
        const { triggerElement } = await setup({ componentsPage, html: groupHTML });
        await componentsPage.wrapElement({ wrapperTagName: 'mdc-spatialnavigationprovider' });
        const menuPopover = componentsPage.page.locator('mdc-menupopover[triggerid="trigger-btn"]');
        const menuItem = menuPopover.locator('mdc-menuitem[label="Profile"]');
        const menuItemCheckbox = menuPopover.locator('mdc-menuitemcheckbox[label="Enable feature"]');
        const menuItemRadio = menuPopover.locator('mdc-menuitemradio[label="Light"]');

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(triggerElement).toBeFocused();

        await keyboard.press(KEYS.ENTER);
        await expect(menuPopover).toBeVisible();

        await expect(menuItem).toBeFocused();

        const waitForMenuItemClick = await componentsPage.waitForEvent(menuItem, 'click');
        await keyboard.press(KEYS.ENTER);
        await expect(waitForMenuItemClick).toEventEmitted();
        await expect(menuPopover).not.toBeVisible();
        await expect(triggerElement).toBeFocused();

        await keyboard.press(KEYS.ENTER);
        await expect(menuPopover).toBeVisible();
        await expect(menuItem).toBeFocused();
        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(menuItemCheckbox).toBeFocused();
        await keyboard.press(KEYS.ENTER);
        await expect(waitForMenuItemClick).toEventEmitted();
        await expect(menuPopover).not.toBeVisible();
        await expect(triggerElement).toBeFocused();
        await expect(menuItemCheckbox).toHaveAttribute('aria-checked', 'true');

        await keyboard.press(KEYS.ENTER);
        await expect(menuPopover).toBeVisible();
        await expect(menuItemCheckbox).toBeFocused();
        await keyboard.press(KEYS.ARROW_DOWN);
        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(menuItemRadio).toBeFocused();
        await keyboard.press(KEYS.ENTER);
        await expect(waitForMenuItemClick).toEventEmitted();
        await expect(menuPopover).not.toBeVisible();
        await expect(triggerElement).toBeFocused();
        await expect(menuItemRadio).toHaveAttribute('aria-checked', 'true');
      });

      await test.step('prevent menu navigation', async () => {
        const { triggerElement } = await setup({
          componentsPage,
          html: `
          <div id="menupopover-test-wrapper">
            <mdc-button id="trigger-btn">Options</mdc-button>
            <mdc-menupopover triggerid="trigger-btn">
              <mdc-menuitem id="menu-item-1" data-spatial-up="" data-spatial-down="menu-item-3"  label="Profile"></mdc-menuitem>
              <mdc-menuitem id="menu-item-2" label="Settings"></mdc-menuitem>
              <mdc-menuitem id="menu-item-3" label="Notifications"></mdc-menuitem>
              <mdc-menuitem id="menu-item-4" data-spatial-up="menu-item-1" label="Logout"></mdc-menuitem>
            </mdc-menupopover>
          </div>
        `,
        });
        await componentsPage.wrapElement({ wrapperTagName: 'mdc-spatialnavigationprovider' });
        const menuPopover = componentsPage.page.locator('mdc-menupopover[triggerid="trigger-btn"]');
        const menuItem1 = menuPopover.locator('#menu-item-1');
        const menuItem3 = menuPopover.locator('#menu-item-3');
        const menuItem4 = menuPopover.locator('#menu-item-4');

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(triggerElement).toBeFocused();

        await keyboard.press(KEYS.ENTER);
        await expect(menuPopover).toBeVisible();

        await expect(menuItem1).toBeFocused();

        // Jump to item 3
        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(menuItem3).toBeFocused();

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(menuItem4).toBeFocused();

        // Loop back to the first item
        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(menuItem1).toBeFocused();

        // No loop back to the last item since item 1 has data-spatial-up=""
        await keyboard.press(KEYS.ARROW_UP);
        await expect(menuItem1).toBeFocused();

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(menuItem3).toBeFocused();

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(menuItem4).toBeFocused();

        // Jump to item 1
        await keyboard.press(KEYS.ARROW_UP);
        await expect(menuItem1).toBeFocused();
      });
    });
  });
});

test.describe('mdc-menupopover arrows', () => {
  const setupArrowMenu = async (
    componentsPage: ComponentsPage,
    options: { showArrow?: boolean; appendTo: boolean; size: boolean; top?: number },
  ) => {
    const { triggerElement } = await setup({
      componentsPage,
      html: `
        <div id="menupopover-test-wrapper">
          <mdc-button id="trigger-btn" style="position: fixed; top: ${options.top ?? 120}px; left: 240px; width: 80px;">
            Options
          </mdc-button>
          <div id="arrow-menu-source"></div>
          <div id="arrow-menu-target"></div>
        </div>`,
    });

    await componentsPage.page.locator('#arrow-menu-source').evaluate((source, config) => {
      const menu = document.createElement('mdc-menupopover') as MenuPopover;
      menu.id = 'arrow-menu';
      menu.triggerID = 'trigger-btn';
      menu.placement = 'bottom-start';
      menu.size = config.size;
      if (config.showArrow !== undefined) menu.showArrow = config.showArrow;
      if (config.appendTo) menu.appendTo = 'arrow-menu-target';
      menu.innerHTML =
        '<mdc-menuitem label="Profile"></mdc-menuitem><mdc-menuitem label="Notifications"></mdc-menuitem>';
      source.appendChild(menu);
    }, options);

    const menu = componentsPage.page.locator('#arrow-menu');
    return { menu, triggerElement, arrow: menu.locator('[part="popover-arrow"]') };
  };

  const expectPositionedArrow = async (
    { menu, triggerElement, arrow }: Awaited<ReturnType<typeof setupArrowMenu>>,
    side: 'top' | 'bottom',
  ) => {
    await expect(menu).toBeVisible();
    await expect(arrow).toBeVisible();
    await expect(async () => {
      const triggerBox = (await triggerElement.boundingBox())!;
      const menuBox = (await menu.boundingBox())!;
      const arrowBox = (await arrow.boundingBox())!;
      const arrowCenterX = arrowBox.x + arrowBox.width / 2;
      const arrowCenterY = arrowBox.y + arrowBox.height / 2;
      expect(Math.abs(arrowCenterX - (triggerBox.x + triggerBox.width / 2))).toBeLessThan(1);
      const menuEdge = side === 'bottom' ? menuBox.y : menuBox.y + menuBox.height;
      expect(Math.abs(arrowCenterY - menuEdge)).toBeLessThan(1);
      if (side === 'bottom') {
        expect(arrowBox.y).toBeGreaterThan(triggerBox.y + triggerBox.height);
      } else {
        expect(arrowBox.y + arrowBox.height).toBeLessThan(triggerBox.y);
      }
    }).toPass();
  };

  for (const size of [false, true]) {
    for (const showArrow of [undefined, false]) {
      test(`should keep ${showArrow === undefined ? 'default' : 'explicit false'} arrows hidden after appendTo and reconnect with size=${size}`, async ({
        componentsPage,
      }) => {
        const { menu, triggerElement, arrow } = await setupArrowMenu(componentsPage, {
          showArrow,
          appendTo: true,
          size,
        });
        await expect(componentsPage.page.locator('#arrow-menu-target > #arrow-menu')).toHaveCount(1);
        await triggerElement.click();
        await expect(menu).toBeVisible();
        await expect(menu).toHaveJSProperty('showArrow', false);
        await expect(arrow).toHaveCount(0);
        await componentsPage.page.keyboard.press(KEYS.ESCAPE);
        await expect(menu).not.toBeVisible();

        await menu.evaluate(element => {
          element.remove();
          document.getElementById('arrow-menu-source')!.appendChild(element);
        });
        await triggerElement.click();
        await expect(menu).toBeVisible();
        await expect(menu).toHaveJSProperty('showArrow', false);
        await expect(arrow).toHaveCount(0);
      });
    }

    for (const appendTo of [false, true]) {
      for (const flipped of [false, true]) {
        test(`should position configured arrows on first open, reopen and reconnect with appendTo=${appendTo}, size=${size}, flipped=${flipped}`, async ({
          componentsPage,
        }) => {
          const elements = await setupArrowMenu(componentsPage, {
            showArrow: true,
            appendTo,
            size,
            top: flipped ? 350 : 120,
          });
          const { menu, triggerElement } = elements;
          const side = flipped ? 'top' : 'bottom';
          if (appendTo) {
            await expect(componentsPage.page.locator('#arrow-menu-target > #arrow-menu')).toHaveCount(1);
          }
          await triggerElement.click();
          await expectPositionedArrow(elements, side);
          await expect(menu).toHaveJSProperty('showArrow', true);
          await expect(menu.locator('mdc-menuitem').first()).toBeFocused();
          await componentsPage.page.keyboard.press(KEYS.ESCAPE);
          await expect(menu).not.toBeVisible();
          await expect(triggerElement).toBeFocused();

          await triggerElement.click();
          await expectPositionedArrow(elements, side);
          await componentsPage.page.mouse.click(20, 20);
          await expect(menu).not.toBeVisible();
          await expect(triggerElement).toBeFocused();

          await menu.evaluate(element => {
            element.remove();
            document.getElementById('arrow-menu-target')!.appendChild(element);
          });
          await expect(menu).toHaveJSProperty('showArrow', true);
          await triggerElement.click();
          await expectPositionedArrow(elements, side);
          await expect(menu.locator('mdc-menuitem').first()).toBeFocused();
          await componentsPage.page.keyboard.press(KEYS.ARROW_DOWN);
          await expect(menu.locator('mdc-menuitem').last()).toBeFocused();
        });
      }
    }

    test(`should position the arrow when configured with appendTo before first opening with size=${size}`, async ({
      componentsPage,
    }) => {
      const elements = await setupArrowMenu(componentsPage, { appendTo: false, size });
      await expect(elements.menu).not.toBeVisible();
      await elements.menu.evaluate((element: MenuPopover) => {
        const menu = element;
        menu.showArrow = true;
        menu.appendTo = 'arrow-menu-target';
      });
      await expect(componentsPage.page.locator('#arrow-menu-target > #arrow-menu')).toHaveCount(1);
      await elements.triggerElement.click();
      await expectPositionedArrow(elements, 'bottom');
      await expect(elements.menu).toHaveJSProperty('showArrow', true);
    });
  }
});
