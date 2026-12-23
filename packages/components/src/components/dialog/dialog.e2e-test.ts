import { expect, Locator } from '@playwright/test';

import { test, ComponentsPage } from '../../../config/playwright/setup';
import { KEYS } from '../../utils/keys';

import { DEFAULTS } from './dialog.constants';
import type Dialog from './dialog.component';

type SetupOptions = {
  componentsPage: ComponentsPage;
  id?: string;
  triggerId?: string;
  zIndex?: number;
  visible?: boolean;
  size?: string;
  variant?: string;
  closeButtonAriaLabel?: string;
  ariaLabel?: string;
  ariaLabelledby?: string;
  role?: HTMLElement['role'];
  headerText?: string;
  descriptionText?: string;
  headerTagName?: string;
  descriptionTagName?: string;
  hideBackdrop?: boolean;
  children?: any;
};

const setup = async (args: SetupOptions) => {
  const { componentsPage, ...restArgs } = args;
  await componentsPage.mount({
    html: `
    <div id="wrapper">
      <div style="height: 10vh">
        <mdc-button
          id="${restArgs.triggerId}"
          aria-label="Trigger Button of Dialog"
        >
          Click Me!
        </mdc-button>
      </div>
      <mdc-dialog
        ${restArgs.id ? `id="${restArgs.id}"` : ''}
        ${restArgs.triggerId ? `triggerId="${restArgs.triggerId}"` : ''}
        ${restArgs.zIndex ? `z-index="${restArgs.zIndex}"` : ''}
        ${restArgs.visible ? `visible="${restArgs.visible}"` : ''}
        ${restArgs.size ? `size="${restArgs.size}"` : ''}
        ${restArgs.hideBackdrop ? `hide-backdrop` : ''}
        ${restArgs.variant ? `variant="${restArgs.variant}"` : ''}
        ${restArgs.closeButtonAriaLabel ? `close-button-aria-label="${restArgs.closeButtonAriaLabel}"` : ''}
        ${restArgs.ariaLabel ? `aria-label="${restArgs.ariaLabel}"` : ''}
        ${restArgs.ariaLabelledby ? `aria-labelledby="${restArgs.ariaLabelledby}"` : ''}
        ${restArgs.role ? `role="${restArgs.role}"` : ''}
        ${restArgs.headerText ? `header-text="${restArgs.headerText}"` : ''}
        ${restArgs.descriptionText ? `description-text="${restArgs.descriptionText}"` : ''}
        ${restArgs.headerTagName ? `header-tag-name="${restArgs.headerTagName}"` : ''}
        ${restArgs.descriptionTagName ? `description-tag-name="${restArgs.descriptionTagName}"` : ''}
      >
        ${restArgs.children}
      </mdc-dialog>
    </div>
    `,
    clearDocument: true,
  });
  await componentsPage.page.locator('div#wrapper').waitFor();
  const dialog = componentsPage.page.locator(`#${restArgs.id}`);
  const triggerButton = componentsPage.page.locator(`#${restArgs.triggerId}`);

  // add event listener to dialog for close event
  // this is to ensure that the dialog closes when the close button is clicked
  // since the dialog is a controlled component, the consumer needs to handle the close event
  // and set the visible attribute to false
  await componentsPage.page.evaluate(dialogId => {
    const dialogElement = document.querySelector(`#${dialogId}`) as Dialog;
    if (dialogElement) {
      dialogElement.onclose = () => {
        dialogElement.visible = false;
      };
    }
  }, restArgs.id);

  await triggerButton.evaluate((el, id) => {
    el.addEventListener('click', () => {
      const dialogElement = document.querySelector(`#${id}`) as Dialog;
      if (dialogElement) {
        dialogElement.visible = true;
      }
    });
  }, restArgs.id);

  return { dialog, triggerButton };
};

const dialogWithAllSlots = {
  id: 'dialog',
  triggerId: 'trigger-btn',
  ariaLabel: 'dialog',
  visible: true,
  variant: 'default',
  closeButtonAriaLabel: 'Close button label',
  headerText: 'Dialog Header',
  descriptionText: 'Dialog Description',
  children: `
    <div slot="dialog-body">
      <p>This is the body content of the dialog.</p>
    </div>
    <mdc-link slot="footer-link" icon-name="placeholder-bold" href='#'>Label</mdc-link>
    <mdc-button slot="footer-button-secondary">Secondary</mdc-button>
    <mdc-button slot="footer-button-primary">Primary</mdc-button>
  `,
};

const dialogWithCustomHeader = {
  id: 'dialog',
  triggerId: 'trigger-btn',
  ariaLabel: 'dialog',
  visible: true,
  variant: 'default',
  closeButtonAriaLabel: 'Close button label',
  headerText: 'Dialog Header',
  descriptionText: 'Dialog Description',
  children: `
    <mdc-icon slot="header-prefix" name="placeholder-bold"></mdc-icon>
    <div slot="dialog-body">
      <p>This is the body content of the dialog.</p>
    </div>
    <mdc-link slot="footer-link" icon-name="placeholder-bold" href='#'>Label</mdc-link>
    <mdc-button slot="footer-button-secondary">Secondary</mdc-button>
    <mdc-button slot="footer-button-primary">Primary</mdc-button>
  `,
};

const dialogWithIframe = {
  id: 'dialog',
  triggerId: 'trigger-btn',
  ariaLabel: 'dialog',
  visible: true,
  variant: 'default',
  closeButtonAriaLabel: 'Close button label',
  headerText: 'Dialog Header',
  descriptionText: 'Dialog Description',
  children: `
    <div slot="dialog-body">
      <p>This is the body content of the dialog.</p>
      <iframe id="frame" style="width: 100%; height: 200px;"></iframe>
    </div>
    <mdc-link slot="footer-link" icon-name="placeholder-bold" href='#'>Label</mdc-link>
    <mdc-button slot="footer-button-secondary">Secondary</mdc-button>
    <mdc-button slot="footer-button-primary">Primary</mdc-button>
  `,
};

const dialogWithTextarea = {
  id: 'dialog',
  triggerId: 'trigger-btn',
  ariaLabel: 'dialog',
  visible: true,
  variant: 'default',
  closeButtonAriaLabel: 'Close button label',
  headerText: 'Dialog Header',
  descriptionText: 'Dialog Description',
  children: `
    <div slot="dialog-body">
      <mdc-textarea label="Type something here..." rows="4" cols="50"></mdc-textarea>
    </div>
  `,
};

test('mdc-dialog', async ({ componentsPage }) => {
  const { dialog, triggerButton } = await setup({ componentsPage, ...dialogWithAllSlots });

  // initial check for the dialog be visible on the screen:
  await dialog.waitFor();
  await test.step('initial visibility', async () => {
    await expect(dialog).toBeVisible();
  });

  /**
   * ACCESSIBILITY
   */
  await test.step('accessibility', async () => {
    await setup({ componentsPage, ...dialogWithAllSlots });
    await componentsPage.accessibility.checkForA11yViolations('dialog-default');
  });

  /**
   * VISUAL REGRESSION
   */
  await test.step('visual-regression', async () => {
    // Test all sizes with complete content (header + body + footer)
    await test.step('size variations', async () => {
      await test.step('matches screenshot for size: small', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, size: 'small' });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-size-small', { element: dialog });
      });

      await test.step('matches screenshot for size: medium', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, size: 'medium' });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-size-medium', { element: dialog });
      });

      await test.step('matches screenshot for size: large', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, size: 'large' });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-size-large', { element: dialog });
      });

      await test.step('matches screenshot for size: xlarge', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, size: 'xlarge' });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-size-xlarge', { element: dialog });
      });

      await test.step('matches screenshot for size: fullscreen', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, size: 'fullscreen' });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-size-fullscreen', { element: dialog });
      });
    });

    // Test variants (only small size)
    await test.step('variant variations', async () => {
      await test.step('matches screenshot for default variant', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, variant: 'default', size: 'small' });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-variant-default', { element: dialog });
      });

      await test.step('matches screenshot for promotional variant', async () => {
        const { dialog } = await setup({
          componentsPage,
          ...dialogWithCustomHeader,
          variant: 'promotional',
          size: 'small',
        });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-variant-promotional', { element: dialog });
      });
    });

    // Test content variations (only small size)
    await test.step('content variations', async () => {
      await test.step('matches screenshot for dialog without header', async () => {
        const dialogWithoutHeader = {
          ...dialogWithAllSlots,
          headerText: undefined,
          descriptionText: undefined,
          ariaLabel: 'dialog without header',
        };
        const { dialog } = await setup({ componentsPage, ...dialogWithoutHeader, size: 'small' });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-no-header', { element: dialog });
      });

      await test.step('matches screenshot for dialog without footer', async () => {
        const dialogWithoutFooter = {
          ...dialogWithAllSlots,
          children: `
            <div slot="dialog-body">
              <p>This is the body content of the dialog without footer.</p>
            </div>
          `,
        };
        const { dialog } = await setup({ componentsPage, ...dialogWithoutFooter, size: 'small' });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-no-footer', { element: dialog });
      });

      await test.step('matches screenshot for dialog with body only', async () => {
        const dialogBodyOnly = {
          ...dialogWithAllSlots,
          headerText: undefined,
          descriptionText: undefined,
          ariaLabel: 'dialog with body only',
          children: `
            <div slot="dialog-body">
              <p>This is the body content of the dialog with only body content.</p>
              <p>No header and no footer elements are provided.</p>
            </div>
          `,
        };
        const { dialog } = await setup({ componentsPage, ...dialogBodyOnly, size: 'small' });
        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-body-only', { element: dialog });
      });

      await test.step('matches screenshot for dialog with a focused textarea in body', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithTextarea, size: 'small' });
        await componentsPage.actionability.pressTab();

        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-with-textarea', { element: dialog });
      });
    });
  });

  /**
   * ATTRIBUTES
   */
  await test.step('attributes', async () => {
    const { dialog, triggerButton } = await setup({
      componentsPage,
      id: 'dialog',
      triggerId: 'trigger-btn',
      closeButtonAriaLabel: 'Close button label',
      ariaLabel: 'dialog-attribute',
      zIndex: 1000,
    });

    await test.step('default attributes', async () => {
      await expect(dialog).toHaveAttribute('z-index', '1000');
      await expect(dialog).toHaveAttribute('size', 'small');
      await expect(dialog).toHaveAttribute('variant', 'default');
      await expect(dialog).toHaveAttribute('header-tag-name', 'h2');
      await expect(dialog).toHaveAttribute('description-tag-name', 'p');
      await expect(dialog).toHaveAttribute('role', 'dialog');
      await expect(dialog).not.toHaveAttribute('hide-backdrop');
    });

    await test.step('accessibility attributes', async () => {
      await expect(dialog).toHaveAttribute('size', DEFAULTS.SIZE);

      await expect(triggerButton).not.toHaveAttribute('aria-expanded');
      await expect(triggerButton).toHaveAttribute('aria-haspopup', 'dialog');

      await expect(dialog).not.toHaveAttribute('header-text');
      await expect(dialog).not.toHaveAttribute('description-text');

      await expect(dialog).toHaveAttribute('aria-label', 'dialog-attribute');
      await expect(dialog).not.toHaveAttribute('aria-labelledby');
      await expect(dialog).toHaveAttribute('aria-describedby', 'trigger-btn');

      const closeDialogButton = componentsPage.page.locator('mdc-button[part="dialog-close-btn"]');
      await expect(closeDialogButton).toHaveAttribute('aria-label', 'Close button label');
    });
  });

  /**
   * BACKDROP
   */
  await test.step('backdrop', async () => {
    await test.step('backdrop should be present by default', async () => {
      const { dialog } = await setup({
        componentsPage,
        id: 'dialog-with-backdrop',
        triggerId: 'trigger-btn',
        visible: true,
        ariaLabel: 'dialog with backdrop',
      });

      await expect(dialog).toBeVisible();

      // Check that backdrop element exists
      const backdrop = componentsPage.page.locator('.dialog-backdrop');
      await expect(backdrop).toBeVisible();
    });

    await test.step('backdrop should not be present when hide-backdrop is set', async () => {
      const { dialog } = await setup({
        componentsPage,
        id: 'dialog-without-backdrop',
        triggerId: 'trigger-btn',
        visible: true,
        hideBackdrop: true,
        ariaLabel: 'dialog without backdrop',
      });

      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAttribute('hide-backdrop');

      // Check that backdrop element does not exist
      const backdrop = componentsPage.page.locator('.dialog-backdrop');
      await expect(backdrop).not.toBeVisible();
    });

    await test.step('backdrop should be removed when dialog is hidden', async () => {
      const { dialog } = await setup({
        componentsPage,
        id: 'dialog-backdrop-on-hide',
        triggerId: 'trigger-btn',
        visible: true,
        ariaLabel: 'dialog backdrop on hide',
      });

      await expect(dialog).toBeVisible();

      // Backdrop should be present
      let backdrop = componentsPage.page.locator('.dialog-backdrop');
      await expect(backdrop).toBeVisible();

      // Hide dialog
      await dialog.evaluate(dialog => {
        dialog.removeAttribute('visible');
      });

      await expect(dialog).not.toBeVisible();

      // Backdrop should be removed
      backdrop = componentsPage.page.locator('.dialog-backdrop');
      await expect(backdrop).not.toBeVisible();
    });

    await test.step('backdrop attribute can be toggled dynamically', async () => {
      const { dialog } = await setup({
        componentsPage,
        id: 'dialog-backdrop-toggle',
        triggerId: 'trigger-btn',
        visible: true,
        hideBackdrop: false,
        ariaLabel: 'dialog backdrop toggle',
      });

      await expect(dialog).toBeVisible();

      // Initially backdrop is present
      let backdrop = componentsPage.page.locator('.dialog-backdrop');
      await expect(backdrop).toBeVisible();

      // Hide the dialog and set hide-backdrop
      await dialog.evaluate(dialog => {
        dialog.removeAttribute('visible');
      });
      await expect(dialog).not.toBeVisible();

      await componentsPage.setAttributes(dialog, { 'hide-backdrop': '' });
      await expect(dialog).toHaveAttribute('hide-backdrop');

      // Show dialog again
      await dialog.evaluate(dialog => {
        dialog.toggleAttribute('visible');
      });
      await expect(dialog).toBeVisible();

      // Backdrop should not be present now
      backdrop = componentsPage.page.locator('.dialog-backdrop');
      await expect(backdrop).not.toBeVisible();
    });

    await test.step('backdrop should be removed when hide-backdrop is changed while dialog is open', async () => {
      const { dialog } = await setup({
        componentsPage,
        id: 'dialog-backdrop-dynamic-change',
        triggerId: 'trigger-btn',
        visible: true,
        hideBackdrop: false,
        ariaLabel: 'dialog backdrop dynamic change',
      });

      await expect(dialog).toBeVisible();

      // Initially backdrop is present
      let backdrop = componentsPage.page.locator('.dialog-backdrop');
      await expect(backdrop).toBeVisible();

      // Change hide-backdrop to true while dialog is open
      await componentsPage.setAttributes(dialog, { 'hide-backdrop': '' });
      await expect(dialog).toHaveAttribute('hide-backdrop');

      // Backdrop should still be visible while dialog is open
      await expect(backdrop).toBeVisible();

      // Close the dialog
      await dialog.evaluate(dialog => {
        dialog.removeAttribute('visible');
      });
      await expect(dialog).not.toBeVisible();

      // Backdrop should now be removed (this is the bug fix being tested)
      backdrop = componentsPage.page.locator('.dialog-backdrop');
      await expect(backdrop).not.toBeVisible();
    });
  });

  /**
   * INTERACTIONS
   */
  await test.step('interactions', async () => {
    await test.step('programmatic', async () => {
      await test.step('dialog should close/open when the visible attribute is changed without trigger', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, triggerId: undefined });
        await expect(dialog).toBeVisible();
        await dialog.evaluate(dialog => {
          dialog.removeAttribute('visible');
        });
        await expect(dialog).not.toBeVisible();
      });
    });

    await test.step('mouse/pointer', async () => {
      await test.step('dialog should close when clicking on close button', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots });

        await componentsPage.page.locator('mdc-button[part="dialog-close-btn"]').click();
        await expect(dialog).not.toBeVisible();
      });
    });

    await test.step('focus and keyboard', async () => {
      await test.step('close button should be focusable with tab and actionable with enter', async () => {
        const { dialog, triggerButton } = await setup({ componentsPage, ...dialogWithAllSlots, visible: false });
        await dialog.evaluate(dialog => {
          dialog.toggleAttribute('visible');
        });
        await expect(dialog).toBeVisible();
        const closeButton = componentsPage.page.locator('mdc-button[part="dialog-close-btn"]');
        await expect(closeButton).toBeFocused();
        await componentsPage.actionability.pressTab();
        await expect(closeButton).not.toBeFocused();
        await componentsPage.actionability.pressShiftTab();
        await expect(closeButton).toBeFocused();

        await componentsPage.page.keyboard.press('Enter');

        await expect(dialog).not.toBeVisible();
        await expect(triggerButton).toBeFocused();
      });

      await test.step('dialog should close on escape keydown and fire onClose event', async () => {
        await dialog.evaluate(dialog => {
          dialog.toggleAttribute('visible');
        });
        await expect(dialog).toBeVisible();

        await componentsPage.page.keyboard.press('Escape');

        await expect(dialog).not.toBeVisible();
        await expect(triggerButton).toBeFocused();
      });

      await test.step('focus should remain only in the dialog when visible', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, visible: false });
        await dialog.evaluate(dialog => {
          dialog.toggleAttribute('visible');
        });
        await expect(dialog).toBeVisible();
        const closeButton = componentsPage.page.locator('mdc-button[part="dialog-close-btn"]');
        await expect(closeButton).toBeFocused();
        await componentsPage.actionability.pressTab();
        const link = componentsPage.page.locator('[slot="footer-link"]');
        await expect(link).toBeFocused();
        await componentsPage.actionability.pressTab();
        const secondaryButton = componentsPage.page.locator('[slot="footer-button-secondary"]');
        await expect(secondaryButton).toBeFocused();
        await componentsPage.actionability.pressTab();
        const primaryButton = componentsPage.page.locator('[slot="footer-button-primary"]');
        await expect(primaryButton).toBeFocused();
        await componentsPage.actionability.pressTab();
        await expect(closeButton).toBeFocused();
      });

      await test.step('focus should remain only in the dialog when buttons are added dynamically', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, visible: false });
        await dialog.evaluate(dialog => {
          dialog.toggleAttribute('visible');
        });
        await expect(dialog).toBeVisible();
        const closeButton = componentsPage.page.locator('mdc-button[part="dialog-close-btn"]');
        await expect(closeButton).toBeFocused();

        // add a new button dynamically
        await componentsPage.page.evaluate(() => {
          const dialog = document.querySelector('mdc-dialog');
          const newButton = document.createElement('mdc-button');
          newButton.textContent = 'New Button';
          newButton.slot = 'dialog-body';
          dialog?.appendChild(newButton);
        });
        // tab through the dialog to check focus
        await componentsPage.actionability.pressTab();
        const newButton = componentsPage.page.locator('mdc-button:has-text("New Button")');
        await expect(newButton).toBeFocused();
        await componentsPage.actionability.pressTab();
        const link = componentsPage.page.locator('[slot="footer-link"]');
        await expect(link).toBeFocused();
        await componentsPage.actionability.pressTab();
        const secondaryButton = componentsPage.page.locator('[slot="footer-button-secondary"]');
        await expect(secondaryButton).toBeFocused();
        await componentsPage.actionability.pressTab();
        const primaryButton = componentsPage.page.locator('[slot="footer-button-primary"]');
        await expect(primaryButton).toBeFocused();
        await componentsPage.actionability.pressTab();
        await expect(closeButton).toBeFocused();

        // press shift tab to go back
        await componentsPage.actionability.pressShiftTab();
        await expect(primaryButton).toBeFocused();
        await componentsPage.actionability.pressShiftTab();
        await expect(secondaryButton).toBeFocused();
        await componentsPage.actionability.pressShiftTab();
        await expect(link).toBeFocused();
        await componentsPage.actionability.pressShiftTab();
        await expect(newButton).toBeFocused();
        await componentsPage.actionability.pressShiftTab();
        await expect(closeButton).toBeFocused();
      });

      await test.step('focus should remain in the dialog when an iframe is inside', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithIframe, visible: false });

        await dialog.evaluate(dialog => {
          // make dialog visible
          dialog.toggleAttribute('visible');

          // add a button element inside of the iframe (no real url will be used to avoid any
          // cross-origin or flakiness issues)
          const iframe = dialog.querySelector('#frame') as HTMLIFrameElement;
          const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
          if (iframeDoc) {
            const button = iframeDoc.createElement('button');
            button.textContent = 'Iframe Button';
            iframeDoc.body.appendChild(button);
          }
        });

        await expect(dialog).toBeVisible();
        const closeButton = componentsPage.page.locator('mdc-button[part="dialog-close-btn"]');
        await expect(closeButton).toBeFocused();

        await componentsPage.actionability.pressTab();
        // firefix requires an extra tab to focus the iframe button
        if (test.info().project.name === 'firefox') {
          await componentsPage.actionability.pressTab();
        }
        const iframeButton = componentsPage.page
          .locator('#frame')
          .contentFrame()
          .getByRole('button', { name: 'Iframe Button' });
        await expect(iframeButton).toBeFocused();

        await componentsPage.actionability.pressTab();
        const link = componentsPage.page.locator('[slot="footer-link"]');
        await expect(link).toBeFocused();
        await componentsPage.actionability.pressTab();
        const secondaryButton = componentsPage.page.locator('[slot="footer-button-secondary"]');
        await expect(secondaryButton).toBeFocused();
        await componentsPage.actionability.pressTab();
        const primaryButton = componentsPage.page.locator('[slot="footer-button-primary"]');
        await expect(primaryButton).toBeFocused();
        await componentsPage.actionability.pressTab();
        await expect(closeButton).toBeFocused();

        // press shift tab to go back
        await componentsPage.actionability.pressShiftTab();
        await expect(primaryButton).toBeFocused();
        await componentsPage.actionability.pressShiftTab();
        await expect(secondaryButton).toBeFocused();
        await componentsPage.actionability.pressShiftTab();
        await expect(link).toBeFocused();
        await componentsPage.actionability.pressShiftTab();
        // firefix requires an extra shift tab to focus the iframe button
        if (test.info().project.name === 'firefox') {
          await componentsPage.actionability.pressShiftTab();
        }
        await expect(iframeButton).toBeFocused();
        await componentsPage.actionability.pressShiftTab();
        await expect(closeButton).toBeFocused();
      });

      await test.step('dialog should focus on close button automatically with visible = true', async () => {
        const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, visible: true });
        await expect(dialog).toBeVisible();
        const closeButton = componentsPage.page.locator('mdc-button[part="dialog-close-btn"]');
        await expect(closeButton).toBeFocused();
      });

      await test.step('focus should pass correctly between different interactive components', async () => {
        const dialogWithFormElements = {
          id: 'dialog',
          triggerId: 'trigger-btn',
          ariaLabel: 'dialog with form elements',
          visible: false,
          variant: 'default',
          closeButtonAriaLabel: 'Close button label',
          headerText: 'Dialog with Form Elements',
          descriptionText: 'Dialog with various form elements for focus testing',
          children: `
            <div slot="dialog-body">
              <mdc-input id="first-input" label="First Input"></mdc-input>
              
              <mdc-checkbox id="standalone-checkbox" checked>Standalone Checkbox</mdc-checkbox>
              
              <mdc-formfieldgroup legend="Checkbox Group">
                <mdc-checkbox id="group-checkbox-1" value="option1">Group Checkbox 1</mdc-checkbox>
                <mdc-checkbox id="group-checkbox-2" value="option2">Group Checkbox 2</mdc-checkbox>
              </mdc-formfieldgroup>
              
              <mdc-radiogroup legend="Radio Group" name="radio-test">
                <mdc-radio id="radio-1" value="radio1">Radio Option 1</mdc-radio>
                <mdc-radio id="radio-2" value="radio2">Radio Option 2</mdc-radio>
              </mdc-radiogroup>
              
              <mdc-button id="dialog-body-button">Dialog Body Button</mdc-button>
              
              <mdc-input id="second-input" label="Second Input"></mdc-input>
            </div>
            <mdc-link slot="footer-link" icon-name="placeholder-bold" href='#'>Footer Link</mdc-link>
            <mdc-button slot="footer-button-secondary">Secondary</mdc-button>
            <mdc-button slot="footer-button-primary">Primary</mdc-button>
          `,
        };

        const { dialog } = await setup({ componentsPage, ...dialogWithFormElements });
        await dialog.evaluate(dialog => {
          dialog.toggleAttribute('visible');
        });
        await expect(dialog).toBeVisible();

        const closeButton = componentsPage.page.locator('mdc-button[part="dialog-close-btn"]');
        const firstInput = componentsPage.page.locator('mdc-input[id="first-input"]');
        const standaloneCheckbox = componentsPage.page.locator('mdc-checkbox[id="standalone-checkbox"]');
        const groupCheckbox1 = componentsPage.page.locator('mdc-checkbox[id="group-checkbox-1"]');
        const groupCheckbox2 = componentsPage.page.locator('mdc-checkbox[id="group-checkbox-2"]');
        const radio1 = componentsPage.page.locator('mdc-radio[id="radio-1"]');
        const dialogBodyButton = componentsPage.page.locator('mdc-button[id="dialog-body-button"]');
        const secondInput = componentsPage.page.locator('mdc-input[id="second-input"]');
        const footerLink = componentsPage.page.locator('[slot="footer-link"]');
        const secondaryButton = componentsPage.page.locator('[slot="footer-button-secondary"]');
        const primaryButton = componentsPage.page.locator('[slot="footer-button-primary"]');

        const elementsInTabOrder = [
          closeButton,
          firstInput,
          standaloneCheckbox,
          groupCheckbox1,
          groupCheckbox2,
          radio1,
          dialogBodyButton,
          secondInput,
          footerLink,
          secondaryButton,
          primaryButton,
        ];

        /* eslint-disable no-await-in-loop */
        for (let i = 0; i < elementsInTabOrder.length; i += 1) {
          const element = elementsInTabOrder[i];

          await expect(element).toBeFocused();
          await componentsPage.actionability.pressTab();
        }

        for (let i = elementsInTabOrder.length - 1; i >= 0; i -= 1) {
          const element = elementsInTabOrder[i];

          await componentsPage.actionability.pressShiftTab();
          await expect(element).toBeFocused();
        }
        /* eslint-enable no-await-in-loop */
      });

      await test.step('focus trap should include searchfield input when dialog contains a searchfield with delegatesFocus', async () => {
        /**
         * mdc-searchfield has a shadow root with delegatesFocus: true. Its internal container
         * div has tabindex="-1". The findFocusable() function with stopAtNonTabbable: true must
         * NOT stop traversal at that div because the shadow root uses delegatesFocus. This ensures
         * the native <input> inside the searchfield is included in the dialog's focus trap cycle.
         */
        const dialogWithSearchfield = {
          id: 'dialog',
          triggerId: 'trigger-btn',
          ariaLabel: 'dialog with searchfield',
          visible: false,
          variant: 'default',
          closeButtonAriaLabel: 'Close button label',
          headerText: 'Dialog with Searchfield',
          children: `
            <div slot="dialog-body">
              <mdc-searchfield
                id="dialog-searchfield"
                label="Search"
                placeholder="Type to search"
                clear-aria-label="clear"
              ></mdc-searchfield>
              <mdc-button id="extra-btn">Extra</mdc-button>
            </div>
          `,
        };

        const { dialog } = await setup({ componentsPage, ...dialogWithSearchfield });
        await dialog.evaluate(d => d.toggleAttribute('visible'));
        await expect(dialog).toBeVisible();

        const closeButton = componentsPage.page.locator('mdc-button[part="dialog-close-btn"]');
        const searchfield = componentsPage.page.locator('mdc-searchfield#dialog-searchfield');
        const searchInput = searchfield.locator('input');
        const extraButton = componentsPage.page.locator('mdc-button#extra-btn');

        // After dialog opens, close button has initial focus
        await expect(closeButton).toBeFocused();

        // Tab → searchfield input (input must be reachable via focus trap despite
        // the internal div[tabindex="-1"] inside the delegatesFocus shadow root)
        await componentsPage.actionability.pressTab();
        await expect(searchInput).toBeFocused();

        // Tab → extra button
        await componentsPage.actionability.pressTab();
        await expect(extraButton).toBeFocused();

        // Tab → wraps back to close button (focus trap cycle)
        await componentsPage.actionability.pressTab();
        await expect(closeButton).toBeFocused();

        // Shift+Tab backwards through the same cycle
        await componentsPage.actionability.pressShiftTab();
        await expect(extraButton).toBeFocused();

        await componentsPage.actionability.pressShiftTab();
        await expect(searchInput).toBeFocused();

        await componentsPage.actionability.pressShiftTab();
        await expect(closeButton).toBeFocused();
      });
    });

    await test.step('spatial navigation', async () => {
      const { dialog } = await setup({ componentsPage, ...dialogWithAllSlots, visible: false });

      await componentsPage.wrapElement({ wrapperTagName: 'mdc-spatialnavigationprovider' });
      const { keyboard } = componentsPage.page;

      await keyboard.press(KEYS.ARROW_DOWN);
      const opener = componentsPage.page.getByText('Click Me!');
      await expect(opener).toBeFocused();

      await keyboard.press(KEYS.ENTER);

      await expect(dialog).toBeVisible();
      const closeButton = componentsPage.page.locator('mdc-button[part="dialog-close-btn"]');
      await expect(closeButton).toBeFocused();
      await keyboard.press(KEYS.ARROW_DOWN);
      const primaryButton = componentsPage.page.locator('[slot="footer-button-primary"]');
      await expect(primaryButton).toBeFocused();
      await keyboard.press(KEYS.ARROW_LEFT);
      const secondaryButton = componentsPage.page.locator('[slot="footer-button-secondary"]');
      await expect(secondaryButton).toBeFocused();
      await keyboard.press(KEYS.ARROW_LEFT);
      const link = componentsPage.page.locator('[slot="footer-link"]');
      await expect(link).toBeFocused();
      await keyboard.press(KEYS.ARROW_UP);
      await expect(closeButton).toBeFocused();

      await keyboard.press(KEYS.ESCAPE);
      await expect(dialog).not.toBeVisible();

      await keyboard.press(KEYS.ENTER);
      await expect(dialog).toBeVisible();

      // focus should be on close button after reopening the dialog
      await expect(closeButton).toBeFocused();

      // close the dialog with the close button
      await keyboard.press(KEYS.ENTER);
      await expect(dialog).not.toBeVisible();
    });
  });

  /**
   * RESPONSIVE SETTINGS
   */
  await test.step('responsive settings', async () => {
    const setup = async ({ size, forceFullScreenDialog }: { size?: string; forceFullScreenDialog?: boolean }) => {
      await componentsPage.mount({
        html: `
      <div id="wrapper">
          <mdc-responsivesettingsprovider id="responsive-settings-provider" ${forceFullScreenDialog ? 'force-fullscreen-dialog' : ''}>
              <mdc-dialog id="dialog" ${size ? `size="${size}"` : ''}>Hello dialog!</mdc-dialog>
          </mdc-responsivesettingsprovider>
      </div>
      `,
        clearDocument: true,
      });

      const dialog = componentsPage.page.locator(`#dialog`);
      const responsiveSettings = componentsPage.page.locator(`#responsive-settings-provider`);
      return { dialog, responsiveSettings };
    };

    await test.step('force-fullscreen-dialog responsive settings changes dialog size settings', async () => {
      const { dialog } = await setup({ forceFullScreenDialog: true });

      await expect(dialog).toHaveAttribute('size', 'fullscreen');
    });

    await test.step("responsive settings takes priority over dialog's size attribute", async () => {
      const { dialog } = await setup({ size: 'medium', forceFullScreenDialog: true });

      await expect(dialog).toHaveAttribute('size', 'fullscreen');
    });

    await test.step('dialog size reacts on responsive settings changes', async () => {
      const { dialog, responsiveSettings } = await setup({ size: 'medium', forceFullScreenDialog: false });

      await expect(dialog).toHaveAttribute('size', 'medium');

      await componentsPage.setAttributes(responsiveSettings, { 'force-fullscreen-dialog': 'true' });

      await expect(dialog).toHaveAttribute('size', 'fullscreen');

      await componentsPage.removeAttribute(responsiveSettings, 'force-fullscreen-dialog');

      await expect(dialog).toHaveAttribute('size', 'medium');
    });
  });

  await test.step('handle multiple overlays', async () => {
    const setup = async () => {
      await componentsPage.mount({
        html: `
          <div id="wrapper">
            <mdc-button id="dialogLvl1Trigger">Open Dialog (lvl 1)</mdc-button>
            <mdc-dialog triggerid="dialogLvl1Trigger" id="dialogLvl1" close-button-aria-label="Close lvl1 dialog">
              <div slot="dialog-body">
                <p>Dialog lvl 1.</p>
                <mdc-button id="popupLvl2Trigger">Open Popover (lvl 2)</mdc-button>
                <mdc-tooltip id="tooltipLvl1" triggerid="popupLvl2Trigger" placement="top"
                  >Open Popover (lvl 2)</mdc-tooltip
                >
                <mdc-popover
                  id="popupLvl2"
                  triggerid="popupLvl2Trigger"
                  hide-on-escape
                  focus-back-to-trigger
                  interactive
                  focus-trap
                  style="top: 30% !important;"
                >
                  <p>Popover lvl 2.</p>
                  <mdc-button id="dialogLvl3Trigger">Open Dialog (lvl 3)</mdc-button>
                  <mdc-tooltip id="tooltipLvl2" triggerid="dialogLvl3Trigger" placement="top"
                    >Open Dialog (lvl 3)</mdc-tooltip
                  >
                  <mdc-dialog
                    id="dialogLvl3"
                    triggerid="dialogLvl3Trigger"
                    aria-label="dialog-lvl3"
                    size="small"
                    close-button-aria-label="Close nested dialog"
                  >
                    <div slot="dialog-body">
                      <p>Dialog lvl 3.</p>
                      <mdc-button id="menuLvl4Trigger">Open Menu (lvl 4)</mdc-button>
                      <mdc-tooltip id="tooltipLvl3" triggerid="menuLvl4Trigger" placement="top"
                        >Open Menu (lvl 4)</mdc-tooltip
                      >
                      <mdc-menupopover id="menuLvl4" triggerid="menuLvl4Trigger">
                        <mdc-menuitem label="Profile"></mdc-menuitem>
                        <mdc-menuitem id="menuLvl5Trigger" label="Settings" arrow-position="trailing"></mdc-menuitem>
                        <mdc-menuitem label="Notifications"></mdc-menuitem>
                        <mdc-menuitem label="Logout" disabled></mdc-menuitem>
                        <mdc-menupopover id="menuLvl5" triggerID="menuLvl5Trigger" placement="right">
                          <mdc-menupopover id="menuLvl6" triggerID="menuLvl6Trigger" placement="right-start">
                            <mdc-menuitem label="Change Password"></mdc-menuitem>
                            <mdc-menuitem label="Two-Factor Authentication"></mdc-menuitem>
                            <mdc-menuitem label="Security Questions"></mdc-menuitem>
                          </mdc-menupopover>
                          <mdc-menuitem label="Account"></mdc-menuitem>
                          <mdc-menuitem label="Privacy" disabled></mdc-menuitem>
                          <mdc-menuitem label="Security" id="menuLvl6Trigger" arrow-position="trailing"></mdc-menuitem>
                          <mdc-menuitem label="Advanced"></mdc-menuitem>
                        </mdc-menupopover>
                      </mdc-menupopover></div
                  ></mdc-dialog>
                </mdc-popover>
              </div>
            </mdc-dialog>
          </div>
        `,
        clearDocument: true,
      });

      await componentsPage.page.evaluate(() => {
        document.addEventListener(
          'click',
          e => {
            const triggerId = (e.target as HTMLElement)?.getAttribute('id');
            if (triggerId && triggerId.endsWith('Trigger')) {
              const dialog = document.getElementById(triggerId.replace(/Trigger$/, ''));
              if (dialog && dialog.tagName === 'MDC-DIALOG') {
                dialog?.toggleAttribute('visible');
              }
            }
          },
          { capture: true },
        );
        document.addEventListener(
          'close',
          e => {
            const dialog = e.target as HTMLElement;
            if (dialog && dialog.tagName === 'MDC-DIALOG') {
              dialog?.toggleAttribute('visible');
            }
          },
          { capture: true },
        );
      });

      const ids = [
        'wrapper',
        'dialogLvl1Trigger',
        'dialogLvl1',
        'popupLvl2Trigger',
        'tooltipLvl1',
        'popupLvl2',
        'dialogLvl3Trigger',
        'tooltipLvl2',
        'dialogLvl3',
        'menuLvl4Trigger',
        'tooltipLvl3',
        'menuLvl4',
        'menuLvl5Trigger',
        'menuLvl5',
        'menuLvl6',
        'menuLvl6Trigger',
      ] as const;

      return Object.fromEntries(ids.map(id => [id, componentsPage.page.locator(`#${id}`)])) as Record<
        (typeof ids)[number],
        Locator
      >;
    };

    await test.step('Setup overlay structure', async () => {
      const {
        dialogLvl1Trigger,
        dialogLvl1,
        tooltipLvl1,
        popupLvl2Trigger,
        popupLvl2,
        tooltipLvl2,
        dialogLvl3Trigger,
        dialogLvl3,
        tooltipLvl3,
        menuLvl4Trigger,
        menuLvl4,
        menuLvl5Trigger,
        menuLvl5,
        menuLvl6Trigger,
        menuLvl6,
      } = await setup();

      // Intercept onComponentStackChanged on all stacked overlay components to detect
      // corrupted indices or re-entrancy (e.g. from popItem/popUntil/remove).
      // Use exposeFunction to capture calls into a Node array.
      const onComponentStackChangedCalls: { id: string; changed: string; zIndex: number }[] = [];
      await componentsPage.page.exposeFunction(
        'recordOnComponentStackChanged',
        (id: string, changed: string, zIndex: number) => {
          onComponentStackChangedCalls.push({ id, changed, zIndex });
        },
      );
      await componentsPage.page.evaluate(() => {
        const record = (window as any).recordOnComponentStackChanged as (
          id: string,
          changed: string,
          zIndex: number,
        ) => void;

        const overlaySelectors = ['mdc-dialog', 'mdc-popover', 'mdc-menupopover'];
        overlaySelectors.forEach(selector => {
          document.querySelectorAll(selector).forEach((el: Element) => {
            const overlay = el as { id?: string; zIndex?: number; onComponentStackChanged?: (change: string) => void };
            const original = overlay.onComponentStackChanged;
            if (typeof original !== 'function') return;
            overlay.onComponentStackChanged = function interceptOnComponentStackChanged(changed: string) {
              record(this.id ?? '', changed, typeof this.zIndex === 'number' ? this.zIndex : 0);
              return original?.apply(this, [changed]);
            };
          });
        });
      });

      await test.step('Keyboard navigation work as expected', async () => {
        const stack: Locator[] = [];
        const stackItemsToBeVisible = () => Promise.all(stack.map(item => expect(item).toBeVisible()));

        await componentsPage.actionability.pressTab();
        await expect(dialogLvl1Trigger).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');

        await expect(dialogLvl1).toBeVisible();
        await expect(dialogLvl1).toHaveAttribute('z-index', '1000');
        stack.push(dialogLvl1);

        await componentsPage.actionability.pressTab();
        await expect(popupLvl2Trigger).toBeFocused();
        await expect(tooltipLvl1).toBeVisible();
        await expect(tooltipLvl1).toHaveAttribute('z-index', '1003');
        await componentsPage.page.keyboard.press('Enter');
        await expect(tooltipLvl1).not.toBeVisible();

        await expect(popupLvl2).toBeVisible();
        await expect(popupLvl2).toHaveAttribute('z-index', '1003');
        stack.push(popupLvl2);

        await componentsPage.actionability.pressTab();
        await expect(dialogLvl3Trigger).toBeFocused();
        await expect(tooltipLvl2).toBeVisible();
        await expect(tooltipLvl2).toHaveAttribute('z-index', '1006');
        await componentsPage.page.keyboard.press('Enter');
        await expect(tooltipLvl2).not.toBeVisible();

        await expect(dialogLvl3).toBeVisible();
        await expect(dialogLvl3).toHaveAttribute('z-index', '1006');
        stack.push(dialogLvl3);

        await componentsPage.actionability.pressTab();
        await expect(menuLvl4Trigger).toBeFocused();
        await expect(tooltipLvl3).toBeVisible();
        await expect(tooltipLvl3).toHaveAttribute('z-index', '1009');
        await componentsPage.page.keyboard.press('Enter');
        await expect(tooltipLvl3).not.toBeVisible();

        await expect(menuLvl4).toBeVisible();
        await expect(menuLvl4).toHaveAttribute('z-index', '1009');
        stack.push(menuLvl4);

        await componentsPage.page.keyboard.press('ArrowDown');
        await expect(menuLvl5Trigger).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');

        await expect(menuLvl5).toBeVisible();
        await expect(menuLvl5).toHaveAttribute('z-index', '1012');
        stack.push(menuLvl5);

        await componentsPage.page.keyboard.press('ArrowDown');
        await expect(menuLvl6Trigger).toBeFocused();
        await componentsPage.page.keyboard.press('Enter');

        await expect(menuLvl6).toBeVisible();
        await expect(menuLvl6).toHaveAttribute('z-index', '1015');
        stack.push(menuLvl6);

        await componentsPage.visualRegression.takeScreenshot('mdc-dialog-multiple-overlays');

        // lvl 6 close
        await componentsPage.page.keyboard.press('Escape');
        await expect(stack.pop()!).not.toBeVisible();
        await stackItemsToBeVisible();

        // lvl 5 close
        await componentsPage.page.keyboard.press('Escape');
        await expect(stack.pop()!).not.toBeVisible();
        await stackItemsToBeVisible();

        // lvl 4 close
        await componentsPage.page.keyboard.press('Escape');
        await expect(stack.pop()!).not.toBeVisible();

        // lvl 3 close
        await componentsPage.page.keyboard.press('Escape');
        await expect(stack.pop()!).not.toBeVisible();
        await stackItemsToBeVisible();

        // lvl 2 tooltip close
        await expect(tooltipLvl2).toBeVisible();
        await componentsPage.page.keyboard.press('Escape');
        await expect(tooltipLvl2).not.toBeVisible();
        await stackItemsToBeVisible();

        // lvl 2  close
        await componentsPage.page.keyboard.press('Escape');
        await expect(stack.pop()!).not.toBeVisible();
        await stackItemsToBeVisible();

        // lvl 1  close
        await componentsPage.page.keyboard.press('Escape');
        await expect(stack.pop()!).not.toBeVisible();
        await stackItemsToBeVisible();
        await expect(dialogLvl1Trigger).toBeFocused();
      });

      await test.step('onComponentStackChanged calls are consistent (no corrupted indices)', async () => {
        const data = onComponentStackChangedCalls;

        const overlayIds = ['dialogLvl1', 'popupLvl2', 'dialogLvl3', 'menuLvl4', 'menuLvl5', 'menuLvl6'];

        // Each overlay must receive exactly one 'added' and exactly one 'removed'
        for (const id of overlayIds) {
          const added = data.filter(c => c.id === id && c.changed === 'added');
          const removed = data.filter(c => c.id === id && c.changed === 'removed');
          expect(added, `${id} should receive exactly one 'added'`).toHaveLength(1);
          expect(removed, `${id} should receive exactly one 'removed'`).toHaveLength(1);
        }

        // 'added' calls for the six overlays must appear in open order
        const addCallsInOrder = data.filter(c => c.changed === 'added' && overlayIds.includes(c.id));
        expect(addCallsInOrder.map(c => c.id)).toEqual(overlayIds);

        // 'removed' must come after 'added' for each overlay (no remove-before-add)
        for (const id of overlayIds) {
          const addIdx = data.findIndex(c => c.id === id && c.changed === 'added');
          const removeIdx = data.findIndex(c => c.id === id && c.changed === 'removed');
          expect(removeIdx, `${id} 'removed' must come after 'added'`).toBeGreaterThan(addIdx);
        }

        // No re-entrancy: no component must receive 'removed' twice in a row (corrupted stack)
        for (let i = 1; i < data.length; i += 1) {
          const prev = data[i - 1];
          const curr = data[i];
          const duplicateRemoved = prev.changed === 'removed' && curr.changed === 'removed' && prev.id === curr.id;
          expect(duplicateRemoved, `re-entrancy: ${curr.id} should not receive 'removed' twice in a row`).toBe(false);
        }
      });

      await test.step('Closing intermediate overlay will close all child and grand-child overlays', async () => {
        await dialogLvl1Trigger.click();
        await expect(dialogLvl1).toBeVisible();

        await popupLvl2Trigger.click();
        await expect(popupLvl2).toBeVisible();

        const closeDialogLvl1Button = componentsPage.page.locator(
          'mdc-button[part="dialog-close-btn"][aria-label="Close lvl1 dialog"]',
        );

        await expect(dialogLvl1).toBeVisible();
        await expect(popupLvl2).toBeVisible();

        // Closing the first level dialog closes all child overlays and focuses back to the trigger
        await closeDialogLvl1Button.click();

        await expect(dialogLvl1).not.toBeVisible();
        await expect(popupLvl2).not.toBeVisible();

        await expect(dialogLvl1Trigger).toBeFocused();

        // Re-open dialog lvl 1 and confirm other overlays are closed
        await dialogLvl1Trigger.click();
        await expect(dialogLvl1).toBeVisible();
        await expect(popupLvl2).not.toBeVisible();
      });
    });
  });
});

test('mdc-dialog hidden', async ({ componentsPage, browserName }) => {
  const { page } = componentsPage;
  await componentsPage.mount({
    html: `
      <mdc-motionprovider motion="full">
        <mdc-button id="trigger-btn">Open dialog</mdc-button>
        <mdc-dialog id="dialog" triggerId="trigger-btn" header-text="Dialog Header" close-button-aria-label="Close">
          <div slot="dialog-body"><p>This is the body content of the dialog.</p></div>
          <mdc-button slot="footer-button-primary" id="dialog-primary">Primary</mdc-button>
        </mdc-dialog>
        <mdc-button id="after-dialog">After dialog</mdc-button>
      </mdc-motionprovider>
    `,
    clearDocument: true,
  });
  // Long durations keep the transitions running while focus and accessibility are checked.
  await page.addStyleTag({
    content: `
      mdc-motionprovider.mds-animation {
        --mds-transition-fade-in: opacity 5s linear;
        --mds-transition-slide-entrance: transform 5s linear;
        --mds-transition-fade-out: opacity 5s linear, visibility 5s linear;
        --mds-transition-slide-exit: transform 5s linear;
      }
    `,
  });

  const dialog = page.locator('mdc-dialog');
  const trigger = page.locator('#trigger-btn');
  const after = page.locator('#after-dialog');
  const closeButton = dialog.locator('mdc-button[part="dialog-close-btn"]');
  await page.evaluate(() => {
    const dialogElement = document.querySelector('mdc-dialog') as Dialog;
    dialogElement.addEventListener('close', () => {
      dialogElement.visible = false;
    });
    document.querySelector('#trigger-btn')?.addEventListener('click', () => {
      dialogElement.visible = true;
    });
  });

  await test.step('hidden dialog is not painted and its content is unreachable', async () => {
    await expect(dialog).toBeHidden();
    await trigger.focus();
    await componentsPage.actionability.pressTab();
    await expect(after).toBeFocused();
    if (browserName === 'chromium') {
      expect(await componentsPage.accessibility.isIgnoredInAccessibilityTree('#dialog')).toBe(true);
    }
  });

  await test.step('focus moves into the dialog while it animates in', async () => {
    await trigger.click();
    await expect.poll(() => dialog.evaluate(element => element.getAnimations().length)).toBeGreaterThan(0);
    await expect(closeButton).toBeFocused();
    if (browserName === 'chromium') {
      expect(await componentsPage.accessibility.isIgnoredInAccessibilityTree('#dialog')).toBe(false);
      expect(await componentsPage.accessibility.isIgnoredInAccessibilityTree('#dialog-primary')).toBe(false);
    }
    await dialog.evaluate(element => element.getAnimations().forEach(animation => animation.finish()));
  });

  await test.step('dialog content is unreachable while the dialog animates out', async () => {
    await page.keyboard.press('Enter');
    await expect.poll(() => dialog.evaluate(element => element.getAnimations().length)).toBeGreaterThan(0);
    await expect(trigger).toBeFocused();
    await componentsPage.actionability.pressTab();
    await expect(after).toBeFocused();
    if (browserName === 'chromium') {
      expect(await componentsPage.accessibility.isIgnoredInAccessibilityTree('#dialog')).toBe(true);
      expect(await componentsPage.accessibility.isIgnoredInAccessibilityTree('#dialog-primary')).toBe(true);
    }
    const isDialogHitTarget = await dialog.evaluate(element => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return !!document.elementFromPoint(x + width / 2, y + height / 2)?.closest('mdc-dialog');
    });
    expect(isDialogHitTarget).toBe(false);
    await expect(dialog).toBeVisible();
  });

  await test.step('dialog is hidden after the exit', async () => {
    await dialog.evaluate(element => element.getAnimations().forEach(animation => animation.finish()));
    await expect(dialog).toBeHidden();
    await expect(closeButton).toBeHidden();
  });
});
