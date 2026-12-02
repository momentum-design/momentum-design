/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
import { expect } from '@playwright/test';

import { ComponentsPage, test } from '../../../config/playwright/setup';
import { KEYS } from '../../utils/keys';
import { ROLE } from '../../utils/roles';
import type Dialog from '../dialog/dialog.component';

import type Popover from './popover.component';
import { COLOR, DEFAULTS, POPOVER_PLACEMENT, TRIGGER } from './popover.constants';
import type { PopoverColor, PopoverPlacement, PopoverTrigger } from './popover.types';

type SetupOptions = {
  componentsPage: ComponentsPage;
  id?: string;
  triggerID: string;
  trigger?: PopoverTrigger;
  placement?: PopoverPlacement;
  delay?: string;
  zIndex?: number;
  visible?: boolean;
  offset?: number;
  interactive?: boolean;
  focusTrap?: boolean;
  showArrow?: boolean;
  color?: PopoverColor;
  disableFlip?: boolean;
  size?: boolean;
  backdrop?: boolean;
  closeButton?: boolean;
  preventScroll?: boolean;
  hideOnBlur?: boolean;
  hideOnEscape?: boolean;
  hideOnOutsideClick?: boolean;
  focusBackToTrigger?: boolean;
  closeButtonAriaLabel?: string;
  ariaLabel?: string;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  disableAriaExpanded?: boolean;
  role?: HTMLElement['role'];
  elementIndexToReceiveFocus?: number;
  children?: any;
};

const setup = async (args: SetupOptions) => {
  const { componentsPage, ...restArgs } = args;
  await componentsPage.mount({
    html: `
    <div id="wrapper">
      <div style="height: 20vh">
        <mdc-button id="${restArgs.triggerID}" aria-label="Trigger Button of Popover">Click Me!</mdc-button>
      </div>
      <mdc-popover
        ${restArgs.id ? `id="${restArgs.id}"` : ''}
        ${restArgs.triggerID ? `triggerID="${restArgs.triggerID}"` : ''}
        ${restArgs.trigger ? `trigger="${restArgs.trigger}"` : ''}
        ${restArgs.placement ? `placement="${restArgs.placement}"` : ''}
        ${restArgs.delay ? `delay="${restArgs.delay}"` : ''}
        ${restArgs.zIndex ? `z-index="${restArgs.zIndex}"` : ''}
        ${restArgs.visible ? 'visible' : ''}
        ${restArgs.offset ? `offset="${restArgs.offset}"` : ''}
        ${restArgs.interactive ? 'interactive' : ''}
        ${restArgs.focusTrap ? 'focus-trap' : ''}
        ${restArgs.showArrow ? 'show-arrow' : ''}
        ${restArgs.color ? `color="${restArgs.color}"` : ''}
        ${restArgs.disableFlip ? 'disable-flip' : ''}
        ${restArgs.size ? 'size' : ''}
        ${restArgs.backdrop ? 'backdrop' : ''}
        ${restArgs.closeButton ? 'close-button' : ''}
        ${restArgs.preventScroll ? `prevent-scroll="${restArgs.preventScroll}"` : ''}
        ${restArgs.hideOnBlur ? `hide-on-blur="${restArgs.hideOnBlur}"` : ''}
        ${restArgs.hideOnEscape ? `hide-on-escape="${restArgs.hideOnEscape}"` : ''}
        ${restArgs.hideOnOutsideClick ? `hide-on-outside-click="${restArgs.hideOnOutsideClick}"` : ''}
        ${restArgs.focusBackToTrigger ? `focus-back-to-trigger="${restArgs.focusBackToTrigger}"` : ''}
        ${restArgs.closeButtonAriaLabel ? `close-button-aria-label="${restArgs.closeButtonAriaLabel}"` : ''}
        ${restArgs.disableAriaExpanded ? 'disable-aria-expanded' : ''}
        ${restArgs.ariaLabel ? `aria-label="${restArgs.ariaLabel}"` : ''}
        ${restArgs.ariaLabelledby ? `aria-labelledby="${restArgs.ariaLabelledby}"` : ''}
        ${restArgs.ariaDescribedby ? `aria-describedby="${restArgs.ariaDescribedby}"` : ''}
        ${restArgs.role ? `role="${restArgs.role}"` : ''}
        ${restArgs.elementIndexToReceiveFocus !== undefined ? `element-index-to-receive-focus="${restArgs.elementIndexToReceiveFocus}"` : ''}
      >
        ${restArgs.children}
      </mdc-popover>
      <mdc-button id="outside-button">Outside Button</mdc-button>
    </div>
    `,
    clearDocument: true,
  });
  const wrapper = componentsPage.page.locator('div#wrapper');
  await wrapper.waitFor();
  const popover = componentsPage.page.locator(`#${restArgs.id}`);
  const triggerButton = componentsPage.page.locator(`#${restArgs.triggerID}`);
  return { popover, triggerButton };
};

const visualTestingSetup = async (componentsPage: ComponentsPage) => {
  let index = 1;
  let popoverHTML = '';

  for (const placement of Object.values(POPOVER_PLACEMENT)) {
    popoverHTML += `
      <div class="button-wrapper" style="position: relative;">
        <mdc-button id="trigger-button-${index}">Click Me!</mdc-button>
      </div>
      <mdc-popover 
        triggerID="trigger-button-${index}" 
        placement="${placement}" 
        show-arrow 
        visible 
      >
        <mdc-text>
          This is a placeholder.
        </mdc-text>
      </mdc-popover>
    `;
    index += 1;
  }

  const popoverWithSelect = `
    <mdc-button id="select-popover-trigger">Select Button</mdc-button>
    <mdc-popover triggerid="select-popover-trigger" interactive>
      <div style="width: 15rem;">
        <mdc-select id="select-popover-1">
          <mdc-selectlistbox>
            <mdc-option value="1" label="Option 1"></mdc-option>
            <mdc-option value="2" label="Option 2"></mdc-option>
            <mdc-option value="3" label="Option 3"></mdc-option>
          </mdc-selectlistbox>
        </mdc-select>
        <mdc-select id="select-popover-2">
          <mdc-selectlistbox>
            <mdc-option value="4" label="Option 4"></mdc-option>
            <mdc-option value="5" label="Option 5"></mdc-option>
            <mdc-option value="6" label="Option 6"></mdc-option>
          </mdc-selectlistbox>
        </mdc-select>
        <mdc-select id="select-popover-3">
          <mdc-selectlistbox>
            <mdc-option value="7" label="Option 7"></mdc-option>
            <mdc-option value="8" label="Option 8"></mdc-option>
            <mdc-option value="9" label="Option 9"></mdc-option>
          </mdc-selectlistbox>
        </mdc-select>
      </div>
    </mdc-popover>
  `;

  await componentsPage.mount({
    html: `
    <div class="popoverWrapper">
      ${popoverHTML}
      <mdc-popover 
        triggerID="trigger-button-1" 
        placement="${POPOVER_PLACEMENT.RIGHT_START}" 
        show-arrow 
        visible 
        color="contrast"
      >
        <mdc-text>
          Popover Contrast
        </mdc-text>
      </mdc-popover>
      ${popoverWithSelect}
      <br/></br/>
    </div>`,
    clearDocument: true,
  });

  const popoverWrapper = componentsPage.page.locator('.popoverWrapper');
  const selectPopoverTrigger = componentsPage.page.locator('#select-popover-trigger');
  await selectPopoverTrigger.click();
  const selectPopoverInternal = componentsPage.page.locator('mdc-select[id="select-popover-2"]');
  await selectPopoverInternal.waitFor();
  await selectPopoverInternal.click();

  await popoverWrapper.waitFor();
  return popoverWrapper;
};

/**
 * ATTRIBUTE TEST CASES
 *
 * @param componentsPage - ComponentsPage instance
 */
const attributeTestCases = async (componentsPage: ComponentsPage) => {
  const { popover, triggerButton } = await setup({
    componentsPage,
    id: 'popover',
    triggerID: 'trigger-button',
    children: 'Lorem ipsum dolor sit amet.',
  });

  /**
   * DEFAULTS ATTRIBUTES
   */
  await test.step('default attributes for popover', async () => {
    await expect(popover).toHaveAttribute('placement', DEFAULTS.PLACEMENT);
    await expect(popover).toHaveAttribute('delay', DEFAULTS.DELAY);
    await expect(popover).toHaveAttribute('z-index', '1000');
    await expect(popover).not.toHaveAttribute('visible');
    await expect(popover).toHaveAttribute('offset', DEFAULTS.OFFSET.toString());
    await expect(popover).not.toHaveAttribute('interactive');
    await expect(popover).not.toHaveAttribute('focus-trap');
    await expect(popover).not.toHaveAttribute('show-arrow');
    await expect(popover).toHaveAttribute('color', DEFAULTS.COLOR);
    await expect(popover).not.toHaveAttribute('disable-flip');
    await expect(popover).not.toHaveAttribute('size');
    await expect(popover).not.toHaveAttribute('backdrop');
    await expect(popover).not.toHaveAttribute('close-button');
    await expect(popover).not.toHaveAttribute('prevent-scroll');
    await expect(popover).not.toHaveAttribute('hide-on-blur');
    await expect(popover).not.toHaveAttribute('hide-on-escape');
    await expect(popover).not.toHaveAttribute('hide-on-outside-click');
    await expect(popover).not.toHaveAttribute('focus-back-to-trigger');
    await expect(popover).not.toHaveAttribute('close-button-aria-label');
    await expect(popover).not.toHaveAttribute('disable-aria-expanded');
    await expect(popover).not.toHaveAttribute('aria-label');
    await expect(popover).not.toHaveAttribute('aria-labelledby');
    await expect(popover).not.toHaveAttribute('aria-describedby');
    await expect(popover).toHaveAttribute('role', DEFAULTS.ROLE);
  });

  /**
   * SET ATTRIBUTES
   */
  await test.step('attributes should be set correctly for popover', async () => {
    await componentsPage.setAttributes(popover, {
      placement: POPOVER_PLACEMENT.TOP,
      trigger: TRIGGER.MANUAL,
      delay: '100,100',
      'z-index': '2000',
      visible: '',
      offset: '8',
      interactive: '',
      'focus-trap': '',
      'show-arrow': '',
      color: COLOR.CONTRAST,
      'disable-flip': 'false',
      size: '',
      backdrop: '',
      'close-button': '',
      'prevent-scroll': '',
      'hide-on-blur': '',
      'hide-on-escape': '',
      'hide-on-outside-click': '',
      'focus-back-to-trigger': '',
      'close-button-aria-label': 'close button',
      'disable-aria-expanded': '',
      'aria-label': 'popover',
      'aria-labelledby': 'popover-label',
      'aria-describedby': 'popover-description',
      role: DEFAULTS.ROLE,
    });
    await expect(popover).toHaveAttribute('placement', POPOVER_PLACEMENT.TOP);
    await expect(popover).toHaveAttribute('delay', '100,100');
    await expect(popover).toHaveAttribute('z-index', '2000');
    await expect(popover).toHaveAttribute('visible');
    await expect(popover).toHaveAttribute('offset', '8');
    await expect(popover).toHaveAttribute('interactive');
    await expect(popover).toHaveAttribute('focus-trap');
    await expect(popover).toHaveAttribute('show-arrow');
    await expect(popover).toHaveAttribute('color', COLOR.CONTRAST);
    await expect(popover).toHaveAttribute('disable-flip', 'false');
    await expect(popover).toHaveAttribute('size');
    await expect(popover).toHaveAttribute('backdrop');
    await expect(popover).toHaveAttribute('close-button');
    await expect(popover).toHaveAttribute('prevent-scroll');
    await expect(popover).toHaveAttribute('hide-on-blur');
    await expect(popover).toHaveAttribute('hide-on-escape');
    await expect(popover).toHaveAttribute('hide-on-outside-click');
    await expect(popover).toHaveAttribute('focus-back-to-trigger');
    await expect(popover).toHaveAttribute('close-button-aria-label', 'close button');
    await expect(popover).toHaveAttribute('disable-aria-expanded');
    await expect(popover).toHaveAttribute('aria-label', 'popover');
    await expect(popover).toHaveAttribute('aria-labelledby', 'popover-label');
    await expect(popover).toHaveAttribute('aria-describedby', 'popover-description');
    await expect(popover).toHaveAttribute('role', DEFAULTS.ROLE);
    // disable-aria-expanded changed after first update
    // it will not remove already existing aria-expanded and aria-haspopup attributes!
    await expect(triggerButton).toHaveAttribute('aria-expanded');
    await expect(triggerButton).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(popover).toHaveAttribute('aria-modal', 'true');
  });

  /**
   * PLACEMENT ATTRIBUTES
   */
  await test.step('Popover Placement Attributes', async () => {
    for (const placement of Object.values(POPOVER_PLACEMENT)) {
      await test.step(`attribute placement ${placement} should be present as expected`, async () => {
        await componentsPage.setAttributes(popover, { placement });
        await expect(popover).toHaveAttribute('placement', placement);
      });
    }
  });

  /**
   * TRIGGER ATTRIBUTES
   */
  await test.step('Popover Trigger Attributes', async () => {
    await test.step('attribute trigger focusin should be present as expected', async () => {
      await componentsPage.setAttributes(popover, { trigger: TRIGGER.FOCUSIN });
      await expect(popover).toHaveAttribute('trigger', TRIGGER.FOCUSIN);
    });

    await test.step('attribute trigger mouseenter should be present as expected', async () => {
      await componentsPage.removeAttribute(popover, 'interactive');
      await componentsPage.setAttributes(popover, { trigger: TRIGGER.MOUSEENTER });
      await expect(popover).toHaveAttribute('trigger', `${TRIGGER.MOUSEENTER} ${TRIGGER.FOCUSIN}`);
    });

    await test.step('attribute trigger mouseenter and interactive popover should be present as expected', async () => {
      await componentsPage.setAttributes(popover, { trigger: TRIGGER.MOUSEENTER, interactive: '' });
      await expect(popover).toHaveAttribute('trigger', `${TRIGGER.MOUSEENTER} ${TRIGGER.CLICK}`);
    });
  });

  /**
   * COLOR ATTRIBUTES
   */
  await test.step('Popover Color Attributes', async () => {
    for (const color of Object.values(COLOR)) {
      await test.step(`attribute placement ${color} should be present as expected`, async () => {
        await componentsPage.setAttributes(popover, { color });
        await expect(popover).toHaveAttribute('color', color);
      });
    }
  });
};

const ariaExpandedAttributeTestCases = async (componentsPage: ComponentsPage) => {
  const { popover, triggerButton } = await setup({
    componentsPage,
    id: 'popover',
    triggerID: 'trigger-button',
    children: 'Lorem ipsum dolor sit amet.',
    visible: true,
    disableAriaExpanded: true,
  });

  await test.step('attributes after disable-aria-expanded should be set correctly for popover', async () => {
    await expect(popover).toHaveAttribute('role', DEFAULTS.ROLE);
    await expect(triggerButton).not.toHaveAttribute('aria-expanded');
    await expect(triggerButton).not.toHaveAttribute('aria-haspopup', 'dialog');
    await expect(popover).toHaveAttribute('aria-modal', 'true');
  });
};

/**
 * INTERACTIONS TEST CASES
 *
 * @param componentsPage - ComponentsPage instance
 */
const interactionsTestCases = async (componentsPage: ComponentsPage) => {
  /**
   * KEYBOARD INTERACTIONS
   */
  await test.step('keyboard', async () => {
    await test.step('Hide on escape (keyboard) inside a dialog', async () => {
      // if hide-on-escape = true and propagate-event-on-escape = false, pressing ESC closes popover, not dialog'
      // Mount a dialog with a popover inside
      await componentsPage.mount({
        html: `
          <mdc-dialog id="test-dialog" visible>
            <div slot="dialog-body">
              <mdc-button id="trigger-button-dialog">Open Popover</mdc-button>
              <mdc-popover
                id="popover"
                triggerId="trigger-button-dialog"
                interactive
                hide-on-escape
                focus-trap
                focus-back-to-trigger
                hide-on-outside-click
              >
                <mdc-button>Button inside Popover inside dialog</mdc-button>
              </mdc-popover>
            </div>
          </mdc-dialog>
        `,
        clearDocument: true,
      });

      const dialog = componentsPage.page.locator('#test-dialog');
      const popover = componentsPage.page.locator('#popover');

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
      }, 'test-dialog');

      // Ensure dialog and popover are visible
      await expect(dialog).toBeVisible();

      await componentsPage.page.locator('#trigger-button-dialog').focus();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).toBeVisible();

      // Focus the popover and press Escape
      await expect(
        componentsPage.page.getByRole('button', { name: 'Button inside Popover inside dialog' }),
      ).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.ESCAPE);

      // Popover should close, dialog should remain open and Popover Button Trigger should be focused
      await expect(popover).not.toBeVisible();
      await expect(dialog).toBeVisible();
      await expect(componentsPage.page.locator('#trigger-button-dialog')).toBeFocused();

      // Press Escape again to close the dialog
      await componentsPage.page.keyboard.press(KEYS.ESCAPE);
      // Dialog should close
      await expect(dialog).not.toBeVisible();
      await expect(popover).not.toBeVisible();
    });
  });

  await test.step('mouse', async () => {
    await test.step('does not display popover when mouse hovers and leaves trigger within open delay', async () => {
      const { popover, triggerButton } = await setup({
        componentsPage,
        id: 'popover-hover',
        triggerID: 'trigger-button-hover',
        trigger: TRIGGER.MOUSEENTER,
        delay: '500,0', // 500ms open delay, 0ms close delay
        children: 'Hover popover content',
      });

      // Verify popover is initially hidden
      await expect(popover).not.toBeVisible();

      // Hover over the trigger
      await triggerButton.hover();

      // Wait for a short time (less than the open delay)
      await componentsPage.page.waitForTimeout(200);

      // Move mouse away from trigger
      await componentsPage.page.mouse.move(0, 0);

      // Wait past the original delay time to ensure popover doesn't appear
      await componentsPage.page.waitForTimeout(400);

      // Popover should still not be visible
      await expect(popover).not.toBeVisible();
    });

    await test.step('does not hide popover when mouse leaves trigger and enters trigger within close delay', async () => {
      const { popover, triggerButton } = await setup({
        componentsPage,
        id: 'popover-hover',
        triggerID: 'trigger-button-hover',
        trigger: TRIGGER.MOUSEENTER,
        delay: '0,1000', // 0ms open delay, 1000ms close delay
        children: 'Hover popover content',
      });

      // Verify popover is initially hidden
      await expect(popover).not.toBeVisible();

      // Hover over the trigger
      await triggerButton.hover();

      // Popover should be visible
      await expect(popover).toBeVisible();

      // Move mouse away from trigger
      await componentsPage.page.mouse.move(0, 0);

      // Wait less than close delay
      await componentsPage.page.waitForTimeout(500);

      // Move mouse back to trigger
      await triggerButton.hover();

      // Popover should be visible
      await expect(popover).toBeVisible();

      // Wait the rest of the close delay time
      await componentsPage.page.waitForTimeout(1000);

      // Popover should be visible
      await expect(popover).toBeVisible();

      await componentsPage.page.mouse.move(0, 0);
      await componentsPage.page.waitForTimeout(1000);
      await expect(popover).not.toBeVisible();
    });

    await test.step('does not hide popover when mouse moves within trigger shadow DOM', async () => {
      await componentsPage.mount({
        html: `
          <div id="wrapper">
            <div style="height: 20vh">
              <mdc-button id="trigger-button-shadow" prefix-icon="placeholder-bold">
                Hover me
              </mdc-button>
            </div>
            <mdc-popover
              id="popover-hover-shadow"
              triggerID="trigger-button-shadow"
              trigger="${TRIGGER.MOUSEENTER}"
              delay="0,100"
              interactive
            >
              Hover popover content
            </mdc-popover>
          </div>
        `,
        clearDocument: true,
      });

      const popover = componentsPage.page.locator('#popover-hover-shadow');
      const triggerButton = componentsPage.page.locator('#trigger-button-shadow');
      await expect(triggerButton.locator('mdc-icon')).toBeVisible();

      await triggerButton.hover();
      await expect(popover).toBeVisible();

      const relatedTarget = await triggerButton.locator('mdc-icon').elementHandle();
      expect(relatedTarget).not.toBeNull();

      await triggerButton.evaluate((trigger, target) => {
        if (!target) return;

        trigger.dispatchEvent(
          new MouseEvent('mouseout', {
            bubbles: true,
            composed: true,
            relatedTarget: target,
          }),
        );
      }, relatedTarget);

      await componentsPage.page.waitForTimeout(200);
      await expect(popover).toBeVisible();

      await triggerButton.evaluate(trigger => {
        trigger.dispatchEvent(
          new MouseEvent('mouseout', {
            bubbles: true,
            composed: true,
            relatedTarget: document.body,
          }),
        );
      });

      await componentsPage.page.waitForTimeout(200);
      await expect(popover).not.toBeVisible();
    });

    await test.step('shows popover on hover when trigger lives inside a shadow root', async () => {
      // Regression test for the original shadow-DOM hover bug:
      // mouseenter/mouseleave are spec'd as `composed: false`, so a document-level listener never
      // sees those events when the trigger is in a shadow root. The fix delegates hover via
      // `mouseover`/`mouseout`, which are `composed: true` and bubble, so they cross the shadow
      // boundary and reach the document-level listener. We host both the popover and its trigger
      // inside a single open shadow root to exercise that cross-boundary path.
      await componentsPage.mount({
        html: `<div id="wrapper"><shadow-host-popover-test></shadow-host-popover-test></div>`,
        clearDocument: true,
      });

      await componentsPage.page.evaluate(() => {
        if (!customElements.get('shadow-host-popover-test')) {
          customElements.define(
            'shadow-host-popover-test',
            class extends HTMLElement {
              connectedCallback() {
                if (this.shadowRoot) return;
                const root = this.attachShadow({ mode: 'open' });
                root.innerHTML = `
                  <div style="height: 20vh">
                    <mdc-button id="shadow-trigger-button">Hover me</mdc-button>
                  </div>
                  <mdc-popover
                    id="shadow-popover"
                    triggerID="shadow-trigger-button"
                    trigger="mouseenter"
                    delay="0,100"
                  >
                    Shadow popover content
                  </mdc-popover>
                `;
              }
            },
          );
        }
      });

      const triggerButton = componentsPage.page.locator('shadow-host-popover-test mdc-button#shadow-trigger-button');
      const popover = componentsPage.page.locator('shadow-host-popover-test mdc-popover#shadow-popover');

      await expect(triggerButton).toBeVisible();

      await triggerButton.hover();
      await expect(popover).toBeVisible();

      // Move the pointer clearly outside the trigger's bounding box. The trigger sits in the
      // top-left corner, so moving to (0,0) would still land on it; compute an empty point past
      // its bottom-right edge to guarantee the pointer actually leaves the trigger subtree.
      const triggerBox = (await triggerButton.boundingBox())!;
      await componentsPage.page.mouse.move(
        triggerBox.x + triggerBox.width + 200,
        triggerBox.y + triggerBox.height + 200,
      );
      await componentsPage.page.waitForTimeout(200);
      await expect(popover).not.toBeVisible();
    });

    await test.step('should keep popover open when mouse moves between trigger and popover', async () => {
      const ADJUSTMENT = 15;
      const placementsToTest = [
        { placement: POPOVER_PLACEMENT.TOP, adjustment: { x: 0, y: -ADJUSTMENT } },
        { placement: POPOVER_PLACEMENT.BOTTOM, adjustment: { x: 0, y: ADJUSTMENT } },
        { placement: POPOVER_PLACEMENT.LEFT, adjustment: { x: -ADJUSTMENT, y: 0 } },
        { placement: POPOVER_PLACEMENT.RIGHT, adjustment: { x: ADJUSTMENT, y: 0 } },
      ] as const;

      const getStartingMousePosition = (
        placement: PopoverPlacement,
        triggerBox: { x: number; y: number; width: number; height: number },
      ) => {
        if (placement === 'bottom') {
          return {
            x: triggerBox.x + triggerBox.width / 2,
            y: triggerBox.y + triggerBox.height - 1,
          };
        }
        if (placement === 'top') {
          return {
            x: triggerBox.x + triggerBox.width / 2,
            y: triggerBox.y + 1,
          };
        }
        if (placement === 'right') {
          return {
            x: triggerBox.x + triggerBox.width - 1,
            y: triggerBox.y + triggerBox.height / 2,
          };
        }
        if (placement === 'left') {
          return {
            x: triggerBox.x + 1,
            y: triggerBox.y + triggerBox.height / 2,
          };
        }

        return undefined;
      };

      await componentsPage.page.locator('#root').evaluate(node => {
        /* eslint-disable no-param-reassign */
        node.style.display = 'flex';
        node.style.justifyContent = 'center';
        node.style.alignItems = 'center';
        /* eslint-enable no-param-reassign */
      });

      for (const { placement, adjustment } of placementsToTest) {
        await test.step(`placement = ${placement}`, async () => {
          const { popover, triggerButton } = await setup({
            componentsPage,
            id: 'popover-hover',
            triggerID: 'trigger-button-hover',
            trigger: TRIGGER.MOUSEENTER,
            children: '<mdc-button>Test Button</mdc-button>',
            interactive: true,
            placement,
          });

          await expect(triggerButton).toBeVisible();

          const triggerBox = (await triggerButton.boundingBox())!;
          const mousePosition: { x: number; y: number } = getStartingMousePosition(placement, triggerBox)!;
          await componentsPage.page.mouse.move(mousePosition.x, mousePosition.y);
          await expect(popover).toBeVisible();

          await componentsPage.page.mouse.move(mousePosition.x + adjustment.x, mousePosition.y + adjustment.y, {
            steps: ADJUSTMENT,
          });

          await expect(popover).toBeVisible();
        });
      }

      await componentsPage.page.locator('#root').evaluate(node => {
        /* eslint-disable no-param-reassign */
        node.style.display = '';
        node.style.justifyContent = '';
        node.style.alignItems = '';
        /* eslint-enable no-param-reassign */
      });
    });
  });

  await test.step('spatial navigation', async () => {
    await componentsPage.mount({
      html: `
          <mdc-dialog id="test-dialog" visible>
            <div slot="dialog-body">
              <mdc-button id="trigger-button-dialog">Open Popover</mdc-button>
              <mdc-popover
                id="popover"
                triggerId="trigger-button-dialog"
                interactive
                hide-on-escape
                focus-trap
                focus-back-to-trigger
                hide-on-outside-click
              >
                <mdc-button>Button inside Popover inside dialog</mdc-button>
              </mdc-popover>
            </div>
          </mdc-dialog>
        `,
      clearDocument: true,
    });

    await componentsPage.wrapElement({ wrapperTagName: 'mdc-spatialnavigationprovider' });
    const { keyboard } = componentsPage.page;

    const dialog = componentsPage.page.locator('#test-dialog');
    const popover = componentsPage.page.locator('#popover');

    await componentsPage.setAttributes(dialog, { visible: '' });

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
    }, 'test-dialog');

    // Ensure dialog and popover are visible
    await expect(dialog).toBeVisible();

    await componentsPage.page.locator('#trigger-button-dialog').focus();
    await keyboard.press(KEYS.ENTER);
    await expect(popover).toBeVisible();

    await componentsPage.page.pause();
    // Focus the popover and press Escape
    await expect(
      componentsPage.page.getByRole('button', { name: 'Button inside Popover inside dialog' }),
    ).toBeFocused();
    await keyboard.press(KEYS.ESCAPE);

    // Popover should close, dialog should remain open and Popover Button Trigger should be focused
    await expect(popover).not.toBeVisible();
    await expect(dialog).toBeVisible();
    await expect(componentsPage.page.locator('#trigger-button-dialog')).toBeFocused();

    // Press Escape again to close the dialog
    await keyboard.press(KEYS.ESCAPE);
    // Dialog should close
    await expect(dialog).not.toBeVisible();
    await expect(popover).not.toBeVisible();
  });
};

/**
 * USER STORIES TEST CASES
 *
 * @param componentsPage - ComponentsPage instance
 */
const userStoriesTestCases = async (componentsPage: ComponentsPage) => {
  await test.step('Default Behavior', async () => {
    const { popover, triggerButton } = await setup({
      componentsPage,
      id: 'popover',
      triggerID: 'trigger-button',
      children: 'Popover content',
    });

    await test.step('Toggle popover on trigger element click (mouse)', async () => {
      await expect(popover).not.toBeVisible();
      await triggerButton.click();
      await expect(popover).toBeVisible();
      await triggerButton.click();
      await expect(popover).not.toBeVisible();
    });

    await test.step('Toggle popover on trigger element activation (keyboard)', async () => {
      await expect(triggerButton).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.SPACE);
      await expect(popover).toBeVisible();
      await componentsPage.page.keyboard.press(KEYS.SPACE);
      await expect(popover).not.toBeVisible();
      await triggerButton.focus();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).toBeVisible();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).not.toBeVisible();
    });

    await test.step('Initial visibility attribute', async () => {
      await expect(popover).not.toBeVisible();
      await triggerButton.click();
      await expect(popover).toBeVisible();
      await componentsPage.removeAttribute(popover, 'visible');
      await expect(popover).not.toBeVisible();
    });
  });

  await test.step('Attributes', async () => {
    const { popover, triggerButton } = await setup({
      componentsPage,
      id: 'popover',
      triggerID: 'trigger-button',
      children: 'Popover content',
    });

    await test.step('Role attribute', async () => {
      await expect(popover).toHaveAttribute('role', ROLE.DIALOG);
      await componentsPage.setAttributes(popover, { role: ROLE.MENU });
      await expect(popover).toHaveAttribute('role', ROLE.MENU);
    });

    await test.step('Placement attribute', async () => {
      await expect(popover).toHaveAttribute('placement', POPOVER_PLACEMENT.BOTTOM);
      await componentsPage.setAttributes(popover, { placement: POPOVER_PLACEMENT.TOP });
      await expect(popover).toHaveAttribute('placement', POPOVER_PLACEMENT.TOP);
    });

    await test.step('Disable Flip attribute', async () => {
      await expect(popover).not.toHaveAttribute('disable-flip');
      await componentsPage.setAttributes(popover, { 'disable-flip': 'true' });
      await expect(popover).toHaveAttribute('disable-flip');
    });

    await test.step('Display arrow attribute', async () => {
      await triggerButton.click();
      await componentsPage.setAttributes(popover, { 'show-arrow': 'true' });
      await expect(popover.locator('.popover-arrow')).toBeVisible();
      await componentsPage.removeAttribute(popover, 'show-arrow');
      await expect(popover.locator('.popover-arrow')).toHaveCount(0);
    });

    await test.step('Hide on outside click attribute', async () => {
      const { popover } = await setup({
        componentsPage,
        id: 'popover',
        triggerID: 'trigger-button',
        visible: true,
        hideOnOutsideClick: true,
        children: 'Popover content',
      });
      await expect(popover).toBeVisible();
      await componentsPage.page.click('#outside-button');
      await expect(popover).not.toBeVisible();
    });

    await test.step('Hide on blur (focus out) attribute', async () => {
      await componentsPage.mount({
        html: `
          <div>
            <mdc-button id="trigger-button">Trigger</mdc-button>
            <mdc-popover id="popover" triggerID="trigger-button" trigger="focusin" hide-on-blur interactive>
              Popover content <mdc-button id="inside-button">button on popover</mdc-button>
            </mdc-popover>
            <mdc-button id="outside-button">Outside</mdc-button>
          </div>
        `,
        clearDocument: true,
      });
      const popover = componentsPage.page.locator('#popover');
      const triggerButton = componentsPage.page.locator('#trigger-button');
      const outsideButton = componentsPage.page.locator('#outside-button');
      await expect(popover).not.toBeVisible();
      await componentsPage.actionability.pressTab();
      await expect(triggerButton).toBeFocused();
      await expect(popover).toBeVisible();
      await componentsPage.actionability.pressTab();
      await expect(popover.locator('#inside-button')).toBeFocused();
      await componentsPage.actionability.pressTab();
      await expect(outsideButton).toBeFocused();
      await expect(popover).not.toBeVisible();
    });

    await test.step('Hide on blur with click trigger - tab away closes non-interactive popover', async () => {
      await componentsPage.mount({
        html: `
          <div>
            <mdc-button id="trigger-button">Trigger</mdc-button>
            <mdc-popover id="popover" triggerID="trigger-button" trigger="click" hide-on-blur>
              Text-only popover content
            </mdc-popover>
            <mdc-button id="outside-button">Outside</mdc-button>
          </div>
        `,
        clearDocument: true,
      });
      const popover = componentsPage.page.locator('#popover');
      const triggerButton = componentsPage.page.locator('#trigger-button');
      const outsideButton = componentsPage.page.locator('#outside-button');

      await expect(popover).not.toBeVisible();

      // Tab to trigger and press Enter to open
      await componentsPage.actionability.pressTab();
      await expect(triggerButton).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).toBeVisible();

      // Tab away should close the popover
      await componentsPage.actionability.pressTab();
      await expect(outsideButton).toBeFocused();
      await expect(popover).not.toBeVisible();
    });

    await test.step('Hide on blur with click trigger - focus within component keeps popover open', async () => {
      await componentsPage.mount({
        html: `
          <div>
            <mdc-button id="trigger-button">Trigger</mdc-button>
            <mdc-popover id="popover" triggerID="trigger-button" trigger="click" hide-on-blur interactive>
              <mdc-button id="inside-button">Inside Button</mdc-button>
            </mdc-popover>
            <mdc-button id="outside-button">Outside</mdc-button>
          </div>
        `,
        clearDocument: true,
      });
      const popover = componentsPage.page.locator('#popover');
      const triggerButton = componentsPage.page.locator('#trigger-button');
      const insideButton = popover.locator('#inside-button');
      const outsideButton = componentsPage.page.locator('#outside-button');

      await expect(popover).not.toBeVisible();

      // Tab to trigger and press Enter to open
      await componentsPage.actionability.pressTab();
      await expect(triggerButton).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).toBeVisible();

      // Tab to inside button - popover should stay open (focus within component)
      await componentsPage.actionability.pressTab();
      await expect(insideButton).toBeFocused();
      await expect(popover).toBeVisible();

      // Tab away from popover should close it
      await componentsPage.actionability.pressTab();
      await expect(outsideButton).toBeFocused();
      await expect(popover).not.toBeVisible();
    });

    await test.step('Hide on escape attribute', async () => {
      await componentsPage.setAttributes(popover, {
        'hide-on-escape': 'true',
        visible: 'true',
      });
      await triggerButton.focus();
      await expect(popover).toBeVisible();
      await componentsPage.page.keyboard.press(KEYS.ESCAPE);
      await expect(popover).not.toBeVisible();
    });

    await test.step('Focus back to trigger attribute', async () => {
      await componentsPage.setAttributes(popover, {
        'focus-back-to-trigger': 'true',
        visible: 'true',
      });
      await expect(popover).toBeVisible();
      await componentsPage.page.keyboard.press(KEYS.ESCAPE);
      await expect(popover).not.toBeVisible();
      await expect(triggerButton).toBeFocused();
    });

    await test.step('Focus trap inside popover', async () => {
      const { popover, triggerButton } = await setup({
        componentsPage,
        id: 'popover',
        triggerID: 'trigger-button',
        focusTrap: true,
        interactive: true,
        children: '<mdc-button id="first">First</mdc-button><mdc-button id="last">Last</mdc-button>',
      });
      await expect(popover).not.toBeVisible();
      await componentsPage.actionability.pressTab();
      await expect(triggerButton).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).toBeVisible();
      await expect(popover.locator('#first')).toBeFocused();
      await componentsPage.actionability.pressTab();
      await expect(popover.locator('#last')).toBeFocused();
      await componentsPage.actionability.pressTab();
      await expect(popover.locator('#first')).toBeFocused();
    });

    await test.step('Focus trap with list should respect roving tabindex', async () => {
      const { popover, triggerButton } = await setup({
        componentsPage,
        id: 'popover',
        triggerID: 'trigger-button',
        focusTrap: true,
        interactive: true,
        children: `
          <mdc-list>
            <mdc-listitem label="Item 1" aria-label="item 1">
              <div slot="trailing-controls">
                <mdc-button id="btn-1" aria-label="action 1">Action</mdc-button>
              </div>
            </mdc-listitem>
            <mdc-listitem label="Item 2" aria-label="item 2">
              <div slot="trailing-controls">
                <mdc-button id="btn-2" aria-label="action 2">Action</mdc-button>
              </div>
            </mdc-listitem>
            <mdc-listitem label="Item 3" aria-label="item 3">
              <div slot="trailing-controls">
                <mdc-button id="btn-3" aria-label="action 3">Action</mdc-button>
              </div>
            </mdc-listitem>
          </mdc-list>
        `,
      });
      await expect(popover).not.toBeVisible();
      await componentsPage.actionability.pressTab();
      await expect(triggerButton).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).toBeVisible();

      // Focus trap initial focus should land on first list item
      const listItem1 = popover.locator('mdc-listitem[label="Item 1"]');
      const listItem2 = popover.locator('mdc-listitem[label="Item 2"]');
      const listItem3 = popover.locator('mdc-listitem[label="Item 3"]');
      const btn1 = popover.locator('#btn-1');
      const btn2 = popover.locator('#btn-2');

      await expect(listItem1).toBeFocused();

      // Tab should move focus to the button inside the active (first) list item only
      await componentsPage.actionability.pressTab();
      await expect(btn1).toBeFocused();

      // Tab again should wrap back to the first list item (not jump to btn-2 or btn-3)
      await componentsPage.actionability.pressTab();
      await expect(listItem1).toBeFocused();

      // Shift+Tab should move focus to the button inside the active (first) list item only
      await componentsPage.actionability.pressShiftTab();
      await expect(btn1).toBeFocused();

      // Shift+Tab again should wrap back to the first list item (not jump to btn-2 or btn-3)
      await componentsPage.actionability.pressShiftTab();
      await expect(listItem1).toBeFocused();

      // Arrow Down should move to the second list item
      await componentsPage.page.keyboard.press(KEYS.ARROW_DOWN);
      await expect(listItem2).toBeFocused();

      // Tab should now move to the button inside the second list item
      await componentsPage.actionability.pressTab();
      await expect(btn2).toBeFocused();

      // Tab again should wrap back to the second list item
      await componentsPage.actionability.pressTab();
      await expect(listItem2).toBeFocused();

      // Arrow Down should move to the third list item
      await componentsPage.page.keyboard.press(KEYS.ARROW_DOWN);
      await expect(listItem3).toBeFocused();

      // Arrow Up should move back to the second list item
      await componentsPage.page.keyboard.press(KEYS.ARROW_UP);
      await expect(listItem2).toBeFocused();
    });

    await test.step('Prevent outside scroll', async () => {
      await componentsPage.setAttributes(popover, {
        preventScroll: 'true',
      });
      const scrollYBefore = await componentsPage.page.evaluate(() => window.scrollY);
      await componentsPage.page.evaluate(() => window.scrollTo(0, 100));
      const scrollYAfter = await componentsPage.page.evaluate(() => window.scrollY);
      expect(scrollYAfter).toBe(scrollYBefore);
    });

    await test.step('Close button inside popover', async () => {
      const { popover, triggerButton } = await setup({
        componentsPage,
        id: 'popover',
        triggerID: 'trigger-button',
        focusTrap: true,
        interactive: true,
        closeButton: true,
        closeButtonAriaLabel: 'Close',
        children: '<mdc-button id="first">First</mdc-button><mdc-button id="last">Last</mdc-button>',
      });
      const closeButton = popover.locator('mdc-button[aria-label="Close"]');
      await componentsPage.actionability.pressTab();
      await expect(triggerButton).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).toBeVisible();
      await expect(closeButton).toBeVisible();
      await expect(closeButton).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).not.toBeVisible();
    });

    await test.step('Backdrop attribute with hide on outside click', async () => {
      await componentsPage.mount({
        html: `
          <div>
            <mdc-button id="trigger-2">Trigger 2 Button</mdc-button>
            <mdc-popover id="second-popover" triggerID="trigger-2">Second Popover Content</mdc-popover>
            <mdc-button id="trigger-1">Trigger 1 Button</mdc-button>
            <mdc-popover id="first-popover" triggerID="trigger-1" backdrop hide-on-outside-click>
              First Popover Content
            </mdc-popover>
          </div>
        `,
        clearDocument: true,
      });
      const trigger1 = componentsPage.page.locator('#trigger-1');
      const popover1 = componentsPage.page.locator('#first-popover');
      const trigger2 = componentsPage.page.locator('#trigger-2');
      const popover2 = componentsPage.page.locator('#second-popover');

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
            <mdc-popover id="first-popover" triggerID="trigger-1" backdrop hide-on-outside-click>
              First Popover Content
            </mdc-popover>
            <mdc-button id="trigger-2">Trigger 2 Button</mdc-button>
            <mdc-popover id="second-popover" triggerID="trigger-2">Second Popover Content</mdc-popover>
          </div>
        `,
        clearDocument: true,
      });
      const trigger1 = componentsPage.page.locator('#trigger-1');
      const popover1 = componentsPage.page.locator('#first-popover');
      const trigger2 = componentsPage.page.locator('#trigger-2');
      const popover2 = componentsPage.page.locator('#second-popover');

      await trigger1.click();
      await expect(popover1).toBeVisible();

      // Force-clicking trigger-2 through the backdrop should close popover1
      // but NOT open popover2, because the backdrop click stops event propagation
      await trigger2.click({ force: true });
      await expect(popover1).not.toBeVisible();
      await expect(popover2).not.toBeVisible();

      // After the backdrop is gone, clicking trigger-2 normally does open popover2
      await trigger2.click();
      await expect(popover2).toBeVisible();
    });

    // TODO: Fix this issue. The first popover should close, and then the 2nd popover should be added into the depth manager. This test case is currently skipped as it fails.
    await test.step.skip('Outside click without backdrop does not stop event propagation', async () => {
      await componentsPage.mount({
        html: `
          <div style="display: flex; flex-direction: row; gap: 10px">
            <mdc-button id="trigger-1">Trigger 1 Button</mdc-button>
            <mdc-popover id="first-popover" triggerID="trigger-1" hide-on-outside-click>
              First Popover Content
            </mdc-popover>
            <mdc-button id="trigger-2">Trigger 2 Button</mdc-button>
            <mdc-popover id="second-popover" triggerID="trigger-2">Second Popover Content</mdc-popover>
          </div>
        `,
        clearDocument: true,
      });
      const trigger1 = componentsPage.page.locator('#trigger-1');
      const popover1 = componentsPage.page.locator('#first-popover');
      const trigger2 = componentsPage.page.locator('#trigger-2');
      const popover2 = componentsPage.page.locator('#second-popover');

      await trigger1.click();
      await expect(popover1).toBeVisible();

      // Clicking trigger-2 (outside popover1, no backdrop) closes popover1 AND opens popover2
      // because outside clicks without a backdrop do NOT stop event propagation
      await trigger2.click();
      await expect(popover1).not.toBeVisible();
      await expect(popover2).toBeVisible();
    });

    await test.step('Element index to receive focus', async () => {
      const { popover, triggerButton } = await setup({
        componentsPage,
        id: 'popover',
        triggerID: 'trigger-button',
        focusTrap: true,
        interactive: true,
        elementIndexToReceiveFocus: 1,
        children:
          '<mdc-button id="first">First</mdc-button><mdc-button id="second">Second</mdc-button><mdc-button id="last">Last</mdc-button>',
      });
      await expect(popover).not.toBeVisible();
      await componentsPage.actionability.pressTab();
      await expect(triggerButton).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).toBeVisible();
      // With elementIndexToReceiveFocus set to 1, the second element should receive focus
      await expect(popover.locator('#second')).toBeFocused();
      await componentsPage.actionability.pressTab();
      await expect(popover.locator('#last')).toBeFocused();
    });

    await test.step('Element index to receive focus defaults to 0', async () => {
      const { popover, triggerButton } = await setup({
        componentsPage,
        id: 'popover-default',
        triggerID: 'trigger-button-default',
        focusTrap: true,
        interactive: true,
        children: '<mdc-button id="first-default">First</mdc-button><mdc-button id="last-default">Last</mdc-button>',
      });
      await expect(popover).not.toBeVisible();
      await componentsPage.actionability.pressTab();
      await expect(triggerButton).toBeFocused();
      await componentsPage.page.keyboard.press(KEYS.ENTER);
      await expect(popover).toBeVisible();
      // Without elementIndexToReceiveFocus, the first element (index 0) should receive focus
      await expect(popover.locator('#first-default')).toBeFocused();
    });
  });

  await test.step('Accessibility', async () => {
    const { popover, triggerButton } = await setup({
      componentsPage,
      id: 'popover',
      triggerID: 'trigger-button',
      interactive: true,
      visible: true,
      ariaLabel: 'Popover label',
      ariaLabelledby: 'popover-label',
      ariaDescribedby: 'popover-desc',
      children: 'Popover content',
    });

    await test.step('Default accessibility attributes', async () => {
      await expect(popover).toHaveAttribute('role', ROLE.DIALOG);
      await expect(popover).toHaveAttribute('aria-label', 'Popover label');
      await expect(popover).toHaveAttribute('aria-labelledby', 'popover-label');
      await expect(popover).toHaveAttribute('aria-describedby', 'popover-desc');
      await expect(popover).toHaveAttribute('aria-modal', 'true');
      await expect(triggerButton).toHaveAttribute('aria-expanded', 'true');
      await componentsPage.removeAttribute(popover, 'visible');
      await expect(triggerButton).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('Popover with disabled aria expanded', async () => {
      await componentsPage.setAttributes(popover, {
        'disable-aria-expanded': 'true',
        visible: 'true',
      });
      // disable-aria-expanded changed after first update
      // it will not remove already existing aria-expanded and aria-haspopup attributes!
      await expect(triggerButton).toHaveAttribute('aria-expanded');
      await expect(triggerButton).toHaveAttribute('aria-haspopup');
    });
  });

  await test.step('Nested Popovers', async () => {
    await test.step('Close only child popover on outside click', async () => {
      const { popover: parentPopover } = await setup({
        componentsPage,
        id: 'parent-popover',
        triggerID: 'trigger-button',
        visible: true,
        hideOnOutsideClick: true,
        children: `
          <mdc-button id="child-trigger">Child</mdc-button>
          <mdc-popover id="child-popover" triggerID="child-trigger" visible hide-on-outside-click>
            <span>Child Content</span>
          </mdc-popover>
        `,
      });
      const childPopover = parentPopover.locator('#child-popover');
      await expect(parentPopover).toBeVisible();
      await expect(childPopover).toBeVisible();
      await componentsPage.page.mouse.click(200, 100); // clicking outside the popover
      await expect(childPopover).not.toBeVisible();
      await expect(parentPopover).toBeVisible();
      await componentsPage.page.mouse.click(200, 100);
      await expect(parentPopover).not.toBeVisible();
    });

    await test.step('Closing parent popover should also close nested child popovers', async () => {
      await componentsPage.mount({
        html: `
        <div id="wrapper">
          <mdc-button id="trigger-button">Open Parent</mdc-button>
          <mdc-popover id="parent-popover" triggerID="trigger-button" interactive backdrop hide-on-escape>
            <p>Parent content</p>
            <mdc-button id="child-trigger">Open Child</mdc-button>
            <mdc-popover id="child-popover" triggerID="child-trigger" interactive backdrop hide-on-escape>
              <p>Child content</p>
              <mdc-button id="grandchild-trigger">Open Grandchild</mdc-button>
              <mdc-popover id="grandchild-popover" triggerID="grandchild-trigger" interactive backdrop hide-on-escape>
                <p>Grandchild content</p>
              </mdc-popover>
            </mdc-popover>
          </mdc-popover>
        </div>
        `,
        clearDocument: true,
      });

      const parentPopover = componentsPage.page.locator('#parent-popover');
      const childPopover = componentsPage.page.locator('#child-popover');
      const grandchildPopover = componentsPage.page.locator('#grandchild-popover');

      // Open all three levels
      await componentsPage.page.locator('#trigger-button').click();
      await expect(parentPopover).toBeVisible();

      await componentsPage.page.locator('#child-trigger').click();
      await expect(childPopover).toBeVisible();

      await componentsPage.page.locator('#grandchild-trigger').click();
      await expect(grandchildPopover).toBeVisible();

      // Close the parent — child and grandchild should also close
      await componentsPage.page.evaluate(() => {
        document.querySelector('#parent-popover')?.removeAttribute('visible');
      });

      await expect(grandchildPopover).not.toBeVisible();
      await expect(childPopover).not.toBeVisible();
      await expect(parentPopover).not.toBeVisible();
    });
  });

  await test.step('Nested MenuPopover', async () => {
    await test.step('Close only child popover on outside click', async () => {
      const { popover: parentPopover } = await setup({
        componentsPage,
        id: 'parent-popover',
        triggerID: 'trigger-button',
        visible: true,
        hideOnOutsideClick: true,
        children: `
          <mdc-button id="child-trigger">Child</mdc-button>
          <mdc-menupopover id="child-popover" triggerID="child-trigger" visible hide-on-outside-click>
            <mdc-menuitem label="menu item"></mdc-menuitem>
          </mdc-menupopover>
        `,
      });
      const childPopover = parentPopover.locator('#child-popover');
      await expect(parentPopover).toBeVisible();
      await expect(childPopover).toBeVisible();
      await componentsPage.page.mouse.click(200, 100); // clicking outside the popover
      await expect(childPopover).not.toBeVisible();
      await expect(parentPopover).toBeVisible();
      await componentsPage.page.mouse.click(200, 100);
      await expect(parentPopover).not.toBeVisible();
    });
  });

  await test.step('Multiple popovers with same trigger using mouse', async () => {
    await componentsPage.mount({
      html: `
        <div style="height: 500px; width: 500px; display: 
        flex; flex-direction: column; align-items: center; justify-content: center;">
          <mdc-button id="trigger-multi">Trigger</mdc-button>
          <mdc-popover id="popover-one" show-arrow triggerID="trigger-multi" trigger="mouseenter" hide-on-escape>This is the first popover</mdc-popover>
          <mdc-popover id="popover-two" show-arrow triggerID="trigger-multi" trigger="click" hide-on-escape
          close-button close-button-aria-label="Close Popover"
          focus-back-to-trigger interactive focus-trap 
          placement="top">this is the second popover</mdc-popover>

        </div>
      `,
      clearDocument: true,
    });
    const trigger = componentsPage.page.locator('#trigger-multi');
    const popoverOne = componentsPage.page.locator('#popover-one');
    const popoverTwo = componentsPage.page.locator('#popover-two');

    // Hover to open first popover
    await trigger.hover();
    await expect(popoverOne).toBeVisible();
    await expect(popoverTwo).not.toBeVisible();

    // Click to open second popover
    await trigger.click();
    await expect(popoverTwo).toBeVisible();
    await expect(popoverOne).toBeVisible();

    // Move mouse away to close first popover
    await componentsPage.page.mouse.move(100, 30);
    await expect(popoverOne).not.toBeVisible();
    await expect(popoverTwo).toBeVisible();

    // Hover again to re-open first popover
    await trigger.hover();
    await expect(popoverOne).toBeVisible();
    await expect(popoverTwo).toBeVisible();

    // Click to close interactive popover
    await trigger.click();
    await expect(popoverTwo).not.toBeVisible();
    await expect(popoverOne).toBeVisible();

    // Move mouse away to close hover popover
    await componentsPage.page.mouse.move(100, 30);
    await expect(popoverOne).not.toBeVisible();
    await expect(popoverTwo).not.toBeVisible();
  });

  await test.step('Multiple popovers with same trigger using keyboard', async () => {
    await componentsPage.mount({
      html: `
        <div style="height: 500px; width: 500px; display: 
        flex; flex-direction: column; align-items: center; justify-content: center;">
          <mdc-button id="trigger-multi">Trigger</mdc-button>
          <mdc-popover id="popover-one" show-arrow triggerID="trigger-multi" trigger="mouseenter" hide-on-escape>This is the first popover</mdc-popover>
          <mdc-popover id="popover-two" show-arrow triggerID="trigger-multi" trigger="click" hide-on-escape
          close-button close-button-aria-label="Close Popover"
          focus-back-to-trigger interactive focus-trap 
          placement="top">this is the second popover</mdc-popover>

        </div>
      `,
      clearDocument: true,
    });
    const trigger = componentsPage.page.locator('#trigger-multi');
    const popoverOne = componentsPage.page.locator('#popover-one');
    const popoverTwo = componentsPage.page.locator('#popover-two');

    // Focus to open first popover
    await componentsPage.actionability.pressTab();
    await expect(trigger).toBeFocused();
    await expect(popoverOne).toBeVisible();
    await expect(popoverTwo).not.toBeVisible();

    // Press Space to open second popover and close first
    await componentsPage.page.keyboard.press(KEYS.SPACE);
    await expect(popoverTwo).toBeVisible();
    await expect(popoverOne).not.toBeVisible();

    // Press Escape to close second popover, first should re-open
    await componentsPage.page.keyboard.press(KEYS.ESCAPE);
    await expect(popoverTwo).not.toBeVisible();
    await expect(popoverOne).toBeVisible();

    // Press Escape again to close first popover
    await componentsPage.page.keyboard.press(KEYS.ESCAPE);
    await expect(popoverOne).not.toBeVisible();
    await expect(trigger).toBeFocused();
  });

  await test.step('Tooltip and popover with keepConnectedTooltipOpen as false', async () => {
    await componentsPage.mount({
      html: `
        <div style="height: 500px; width: 500px; display: 
        flex; flex-direction: column; align-items: center; justify-content: center;">
          <mdc-button id="trigger-multi">Trigger</mdc-button>
          <mdc-tooltip id="tooltip" show-arrow triggerID="trigger-multi">This is a tooltip</mdc-tooltip>
          <mdc-popover 
            id="popover" 
            triggerID="trigger-multi" 
            trigger="click" 
            show-arrow 
            hide-on-escape
            close-button 
            close-button-aria-label="Close Popover"
            focus-back-to-trigger 
            hide-on-outside-click
            interactive 
            focus-trap
            placement="top"
          >Click Popover</mdc-popover>
        </div>
      `,
      clearDocument: true,
    });
    const trigger = componentsPage.page.locator('#trigger-multi');
    const tooltip = componentsPage.page.locator('#tooltip');
    const popover = componentsPage.page.locator('#popover');

    // Hover to open tooltip
    await trigger.hover();
    await expect(tooltip).toBeVisible();
    await expect(popover).not.toBeVisible();

    // Click to open popover, tooltip should close
    await trigger.click();
    await expect(popover).toBeVisible();
    await expect(tooltip).not.toBeVisible();

    // Hover again while popover is open, tooltip should NOT open, popover remains open
    await componentsPage.page.mouse.move(0, 0);
    await trigger.hover();
    await expect(popover).toBeVisible();
    await expect(tooltip).not.toBeVisible();

    // Click outside to close popover, tooltip should remain closed
    await componentsPage.page.mouse.click(0, 0);
    await expect(popover).not.toBeVisible();
    await expect(tooltip).not.toBeVisible();

    // Tooltip should be hoverable again
    await trigger.hover();
    await expect(tooltip).toBeVisible();
    await expect(popover).not.toBeVisible();
  });

  await test.step('Popover and Tooltip on same trigger and Dialog opens', async () => {
    await componentsPage.mount({
      html: `
        <div style="height: 500px; width: 500px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <mdc-button id="trigger">Trigger</mdc-button>
          <mdc-tooltip id="tooltip" show-arrow triggerID="trigger">Tooltip content</mdc-tooltip>
          <mdc-popover id="popover" triggerID="trigger" trigger="click" show-arrow interactive focus-trap keep-connected-tooltip-closed>
            <mdc-button id="open-dialog">Open Dialog</mdc-button>
          </mdc-popover>
          <mdc-dialog id="dialog" close-button-aria-label="Close Dialog">
            <div slot="dialog-body">
              <mdc-text>Dialog Content</mdc-text>
              <mdc-button id="dialog-action">Action</mdc-button>
            </div>
          </mdc-dialog>
        </div>
      `,
      clearDocument: true,
    });

    // Attach click handler to #open-dialog to open dialog and close popover
    await componentsPage.page.evaluate(() => {
      const openDialogBtn = document.querySelector('#open-dialog');
      if (openDialogBtn) {
        openDialogBtn.addEventListener('click', () => {
          const popover = document.querySelector('#popover') as Popover;
          if (popover) popover.visible = false;
          const dialog = document.querySelector('#dialog') as Dialog;
          if (dialog) dialog.visible = true;
        });
      }
    });

    const trigger = componentsPage.page.locator('#trigger');
    const tooltip = componentsPage.page.locator('#tooltip');
    const popover = componentsPage.page.locator('#popover');
    const openDialogBtn = componentsPage.page.locator('#open-dialog');
    const dialog = componentsPage.page.locator('#dialog');
    const dialogCloseButton = dialog.locator('mdc-button[aria-label="Close Dialog"]');

    // Focus on trigger, tooltip should open
    await componentsPage.actionability.pressTab();
    await expect(trigger).toBeFocused();
    await expect(tooltip).toBeVisible();

    // Press Space to open popover, tooltip should close, popover opens, focus moves inside
    await componentsPage.page.keyboard.press(KEYS.SPACE);
    await expect(popover).toBeVisible();
    await expect(tooltip).not.toBeVisible();
    await expect(openDialogBtn).toBeFocused();

    // Press Space on action inside popover to open dialog
    await componentsPage.page.keyboard.press(KEYS.SPACE);

    await expect(dialog).toBeVisible();
    await expect(popover).not.toBeVisible();
    await expect(tooltip).not.toBeVisible();
    await expect(dialogCloseButton).toBeFocused();
  });

  await test.step('Focus does not return to trigger by default', async () => {
    await componentsPage.mount({
      html: `
        <div style="height: 500px; width: 500px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <mdc-button id="trigger">Trigger</mdc-button>
          <mdc-tooltip id="tooltip" show-arrow triggerID="trigger">Tooltip content</mdc-tooltip>
            <mdc-popover id="popover" triggerID="trigger" trigger="click" show-arrow interactive focus-trap hide-on-escape>
              <mdc-button id="popover-action">Action</mdc-button>
            </mdc-popover>
        </div>
      `,
      clearDocument: true,
    });

    const trigger = componentsPage.page.locator('#trigger');
    const tooltip = componentsPage.page.locator('#tooltip');
    const popover = componentsPage.page.locator('#popover');
    const popoverActionButton = componentsPage.page.locator('#popover-action');

    // Focus on trigger, tooltip should open
    await componentsPage.actionability.pressTab();
    await expect(trigger).toBeFocused();
    await expect(tooltip).toBeVisible();

    // Press Space to open popover, tooltip should close, popover opens, focus moves inside
    await componentsPage.page.keyboard.press(KEYS.SPACE);
    await expect(popover).toBeVisible();
    await expect(tooltip).not.toBeVisible();
    await expect(popoverActionButton).toBeFocused();

    // Press Escape to close popover
    await componentsPage.page.keyboard.press(KEYS.ESCAPE);

    await expect(popover).not.toHaveAttribute('visible');
    await expect(trigger).not.toBeFocused();
    await expect(tooltip).not.toHaveAttribute('visible');
  });

  await test.step('Focus does return to trigger when popover has focus-back-to-trigger attribute', async () => {
    await componentsPage.mount({
      html: `
        <div style="height: 500px; width: 500px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <mdc-button id="trigger">Trigger</mdc-button>
          <mdc-tooltip id="tooltip" show-arrow triggerID="trigger">Tooltip content</mdc-tooltip>
            <mdc-popover id="popover" triggerID="trigger" trigger="click" show-arrow interactive focus-trap hide-on-escape focus-back-to-trigger>
              <mdc-button id="popover-action">Action</mdc-button>
            </mdc-popover>
        </div>
      `,
      clearDocument: true,
    });

    const trigger = componentsPage.page.locator('#trigger');
    const tooltip = componentsPage.page.locator('#tooltip');
    const popover = componentsPage.page.locator('#popover');
    const popoverActionButton = componentsPage.page.locator('#popover-action');

    // Focus on trigger, tooltip should open
    await componentsPage.actionability.pressTab();
    await expect(trigger).toBeFocused();
    await expect(tooltip).toBeVisible();

    // Press Space to open popover, tooltip should close, popover opens, focus moves inside
    await componentsPage.page.keyboard.press(KEYS.SPACE);
    await expect(popover).toBeVisible();
    await expect(tooltip).not.toBeVisible();
    await expect(popoverActionButton).toBeFocused();

    // Press Space on action inside popover to open dialog
    await componentsPage.page.keyboard.press(KEYS.ESCAPE);

    await expect(popover).not.toHaveAttribute('visible');
    await expect(trigger).toBeFocused();
    await expect(tooltip).not.toHaveAttribute('visible');
  });

  await test.step('Tooltip on trigger element does not open if it does not have visual focus when popover is closed', async () => {
    await componentsPage.mount({
      html: `
        <div style="height: 500px; width: 500px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <p id="text-outside-popover">Backdrop</p>
          <mdc-button id="trigger">Trigger</mdc-button>
          <mdc-tooltip id="tooltip" show-arrow triggerID="trigger">Tooltip content</mdc-tooltip>
            <mdc-popover id="popover" triggerID="trigger" trigger="click" placement="bottom" show-arrow interactive focus-trap hide-on-escape hide-on-outside-click backdrop focus-back-to-trigger>
              <mdc-button id="popover-action">Action</mdc-button>
              <p id="popover-label">Popover Label</p>
            </mdc-popover>
        </div>
      `,
      clearDocument: true,
    });

    const trigger = componentsPage.page.locator('#trigger');
    const tooltip = componentsPage.page.locator('#tooltip');
    const popover = componentsPage.page.locator('#popover');
    const popoverActionButton = componentsPage.page.locator('#popover-action');
    const popoverLabel = componentsPage.page.locator('#popover-label');
    const backdrop = componentsPage.page.locator('#text-outside-popover');

    // Focus on trigger, tooltip should open
    await trigger.hover();
    await expect(tooltip).toBeVisible();

    // Open popover, tooltip should close, popover opens, focus moves inside
    await trigger.click();
    await expect(popover).toBeVisible();
    await expect(tooltip).not.toBeVisible();
    await expect(popoverActionButton).toBeFocused();

    // Click on p tag to remove focus from inside popover
    await popoverLabel.click();
    await expect(popoverActionButton).not.toBeFocused();

    // Click on backdrop to close popover
    await backdrop.click({ force: true });

    await expect(popover).not.toHaveAttribute('visible');
    await expect(trigger).toBeFocused();
    await expect(tooltip).not.toHaveAttribute('visible');
  });

  await test.step('Popover should determine z-index for backdrop with default values', async () => {
    await componentsPage.mount({
      html: `
        <div style="display: flex; height: 100%; flex-direction: column; justify-content: center;">
          <mdc-button id="trigger">Trigger</mdc-button>
          <mdc-popover id="parent-popover" triggerID="trigger" backdrop>
            <p>Popover content</p>
            <mdc-button id="nested-popover-trigger">Action</mdc-button>
            <mdc-popover id="nested-popover" triggerID="nested-popover-trigger" backdrop>
              <p>Nested Popover content</p>
            </mdc-popover>
          </mdc-popover>
        </div>
      `,
      clearDocument: true,
    });
    const trigger = componentsPage.page.locator('#trigger');
    await trigger.click();

    await expect(componentsPage.page.locator('#parent-popover')).toHaveCSS('z-index', '1000');
    await expect(trigger).toHaveCSS('z-index', '999');
    await expect(componentsPage.page.locator('div[class="popover-backdrop"]')).toHaveCSS('z-index', '998');

    const nestedPopoverTrigger = componentsPage.page.locator('#nested-popover-trigger');
    await nestedPopoverTrigger.waitFor();
    await nestedPopoverTrigger.click();

    await expect(componentsPage.page.locator('#nested-popover')).toHaveCSS('z-index', '1003');
    await expect(nestedPopoverTrigger).toHaveCSS('z-index', '1002');
    await expect(componentsPage.page.locator('#parent-popover div[class="popover-backdrop"]')).toHaveCSS(
      'z-index',
      '1001',
    );
  });

  await test.step('Popover should determine z-index for backdrop with custom z-index values', async () => {
    await componentsPage.mount({
      html: `
        <div style="display: flex; height: 100%; flex-direction: column; justify-content: center;">
          <mdc-button id="trigger">Trigger</mdc-button>
          <mdc-popover id="parent-popover" triggerID="trigger" backdrop z-index="2500">
            <p>Popover content</p>
            <mdc-button id="nested-popover-trigger">Action</mdc-button>
            <mdc-popover id="nested-popover" triggerID="nested-popover-trigger" backdrop z-index="3500">
              <p>Nested Popover content</p>
            </mdc-popover>
          </mdc-popover>
        </div>
      `,
      clearDocument: true,
    });
    const trigger = componentsPage.page.locator('#trigger');
    await trigger.click();

    await expect(componentsPage.page.locator('#parent-popover')).toHaveCSS('z-index', '2500');
    await expect(trigger).toHaveCSS('z-index', '2499');
    await expect(componentsPage.page.locator('div[class="popover-backdrop"]')).toHaveCSS('z-index', '2498');

    const nestedPopoverTrigger = componentsPage.page.locator('#nested-popover-trigger');
    await nestedPopoverTrigger.waitFor();
    await nestedPopoverTrigger.click();

    await expect(componentsPage.page.locator('#nested-popover')).toHaveCSS('z-index', '3500');
    await expect(nestedPopoverTrigger).toHaveCSS('z-index', '3499');
    await expect(componentsPage.page.locator('#parent-popover div[class="popover-backdrop"]')).toHaveCSS(
      'z-index',
      '3498',
    );
  });
};

test.describe('mdc-popover fixed overlays', () => {
  const fixedOverlaysHTML = `
    <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 1.5rem; width: 14rem;">
      <mdc-button id="tooltip-trigger">Details</mdc-button>
      <mdc-tooltip id="fixed-tooltip" triggerid="tooltip-trigger" strategy="fixed"
        placement="right" offset="8" show-arrow delay="0,0">Settings details</mdc-tooltip>
      <mdc-button id="nested-trigger">Open nested</mdc-button>
      <mdc-popover id="fixed-popover" triggerid="nested-trigger" strategy="fixed"
        placement="right" offset="8" hide-on-escape>Nested content</mdc-popover>
      <mdc-select label="Example choice" placeholder="Choose an option" strategy="fixed"
        style="align-self: stretch; --mdc-select-listbox-width: 12rem;">
        <mdc-selectlistbox>
          <mdc-option value="first" label="First option"></mdc-option>
          <mdc-option value="second" label="Second option"></mdc-option>
        </mdc-selectlistbox>
      </mdc-select>
    </div>
  `;

  const mountAndOpenParent = async (componentsPage: ComponentsPage, html: string) => {
    const { page } = componentsPage;
    await page.setViewportSize({ width: 640, height: 480 });
    await componentsPage.mount({ html, clearDocument: true });
    await page.getByRole('button', { name: 'Open settings', exact: true }).click();
    await expect(page.locator('#outer-popover')).toBeVisible();
  };

  const openAndCaptureFixedOverlays = async (componentsPage: ComponentsPage, fileNameSuffix: string) => {
    const { page } = componentsPage;
    await page.getByRole('button', { name: 'Open nested', exact: true }).click();
    await page.getByRole('combobox', { name: 'Example choice' }).click();
    // The open Select list adds a backdrop that blocks hover, so open the Tooltip directly.
    await componentsPage.setAttributes(page.locator('#fixed-tooltip'), { visible: '' });

    for (const overlay of [page.locator('#fixed-tooltip'), page.locator('#fixed-popover'), page.getByRole('listbox')]) {
      await expect(overlay).toBeVisible();
      await componentsPage.waitForStablePosition(overlay);
    }
    await componentsPage.visualRegression.takeScreenshot('mdc-popover-fixed-overlays', {
      source: 'userflow',
      fileNameSuffix,
    });
  };

  const selectFirstOptionAndClose = async (componentsPage: ComponentsPage) => {
    const { page } = componentsPage;
    await page.getByRole('option', { name: 'First option', exact: true }).click();
    await expect(page.getByRole('listbox')).not.toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Example choice' })).toContainText('First option');
    await page.keyboard.press(KEYS.ESCAPE);
    await expect(page.locator('#fixed-popover')).not.toBeVisible();
    await page.keyboard.press(KEYS.ESCAPE);
    await expect(page.locator('#outer-popover')).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Open settings', exact: true })).toBeFocused();
  };

  for (const { name, elevated, style, snapshot } of [
    { name: 'without elevation', elevated: false, style: '', snapshot: 'no-elevation' },
    { name: 'with elevation', elevated: true, style: '', snapshot: 'elevation' },
    { name: 'with a custom filter', elevated: false, style: 'filter: brightness(1);', snapshot: 'custom-filter' },
    {
      name: 'with a backdrop filter',
      elevated: false,
      style: 'backdrop-filter: blur(0.25rem);',
      snapshot: 'backdrop-filter',
    },
    { name: 'with elevation disabled', elevated: true, style: 'filter: none;', snapshot: 'elevation-disabled' },
  ]) {
    test(`should anchor fixed overlays ${name}`, async ({ componentsPage }) => {
      // Without a filter, the Popover is not a containing block, so this content stays at the viewport origin.
      const viewportFixedContent =
        snapshot === 'elevation-disabled' ? '<div style="position: fixed; top: 0; left: 0;">Fixed content</div>' : '';
      await mountAndOpenParent(
        componentsPage,
        `
          <div class="${elevated ? 'mds-elevation' : ''}" style="padding: 2rem;">
            <mdc-button id="outer-trigger">Open settings</mdc-button>
            <mdc-popover id="outer-popover" triggerid="outer-trigger" placement="bottom-start"
              interactive hide-on-escape focus-back-to-trigger style="${style}">
              ${fixedOverlaysHTML}
              ${viewportFixedContent}
            </mdc-popover>
          </div>
        `,
      );

      await openAndCaptureFixedOverlays(componentsPage, snapshot);
      await selectFirstOptionAndClose(componentsPage);
    });
  }

  // Consumer styles can create a nearer containing block inside the Popover shadow root.
  for (const { containingBlock, snapshot } of [
    { containingBlock: 'will-change: transform;', snapshot: 'scrolled-will-change' },
    { containingBlock: 'contain: layout;', snapshot: 'scrolled-contain-layout' },
  ]) {
    test(`should anchor fixed overlays after scrolling a shadow part with ${containingBlock}`, async ({
      componentsPage,
    }) => {
      await mountAndOpenParent(
        componentsPage,
        `
          <div class="mds-elevation" style="padding: 2rem;">
            <style>
              #outer-popover::part(popover-content) {
                ${containingBlock}
                height: 20rem;
              }
            </style>
            <mdc-button id="outer-trigger">Open settings</mdc-button>
            <mdc-popover id="outer-popover" triggerid="outer-trigger" placement="bottom-start"
              interactive size hide-on-escape focus-back-to-trigger style="--mdc-popover-max-width: 22rem;">
              <div style="padding-block: 4rem 28rem;">${fixedOverlaysHTML}</div>
            </mdc-popover>
          </div>
        `,
      );
      await componentsPage.page
        .locator('#outer-popover')
        .evaluate(element => element.shadowRoot!.querySelector('[part="popover-content"]')!.scrollBy(0, 48));

      await openAndCaptureFixedOverlays(componentsPage, snapshot);
      await selectFirstOptionAndClose(componentsPage);
    });
  }
});

test('mdc-popover', async ({ componentsPage }) => {
  /**
   * ATTRIBUTES
   */
  await test.step('attributes for popover component', async () => {
    await attributeTestCases(componentsPage);
  });

  /**
   * PROPERTIES
   */
  await test.step('properties for popover component', async () => {
    await test.step('default attributes for popover', async () => {
      const { popover, triggerButton } = await setup({
        componentsPage,
        id: 'popover',
        triggerID: 'trigger-button',
        children: 'Lorem ipsum dolor sit amet.',
      });

      await triggerButton.evaluate((el: HTMLElement) => {
        const { style } = el;
        style.width = '500px';
        style.height = '500px';
      });

      await expect(popover).toHaveAttribute('offset', '4');
      // open the popover
      await triggerButton.click();
      await expect(popover).toBeVisible();
      // With the default offset, the popover should be positioned at the bottom of the trigger with a 4px gap
      const defaultOffsetBBox = (await popover.boundingBox())!;
      // Firefox round values differently than other browsers, so we need to use Math.floor to compare the values
      expect(Math.floor(defaultOffsetBBox.x)).toEqual(132);
      expect(Math.floor(defaultOffsetBBox.y)).toEqual(504);
      // close the popover
      await triggerButton.click();

      // Align the popover to the center of the trigger using offset property
      await popover.evaluate((popoverEl: Popover) => {
        // eslint-disable-next-line no-param-reassign
        popoverEl.offset = ({ rects }) => ({
          mainAxis: -rects.reference.height / 2 - rects.floating.height / 2,
        });
      });

      await expect(popover).toHaveAttribute('offset', '');
      // open the popover
      await triggerButton.click();
      await expect(popover).toBeVisible();
      // With the custom offset, the popover should be centered to the trigger
      const centeredOffsetBBox = (await popover.boundingBox())!;
      expect(Math.floor(centeredOffsetBBox.x)).toEqual(132);
      expect(Math.floor(centeredOffsetBBox.y)).toEqual(227);
    });

    await test.step('should flip before its offset moves it outside the viewport', async () => {
      await componentsPage.mount({
        html: `
          <div>
            <button
              id="viewport-edge-trigger"
              style="position: fixed; top: 100px; left: 200px;"
            >
              Trigger
            </button>
            <mdc-popover
              id="viewport-edge-popover"
              triggerID="viewport-edge-trigger"
              placement="top"
              show-arrow
              animation-frame
              style="height: 40px;"
            >
              Popover content
            </mdc-popover>
          </div>
        `,
        clearDocument: true,
      });

      const trigger = componentsPage.page.locator('#viewport-edge-trigger');
      const popover = componentsPage.page.locator('#viewport-edge-popover');

      await trigger.click();
      await expect(popover).toBeVisible();
      await expect(async () => {
        const [triggerBox, popoverBox] = await Promise.all([trigger.boundingBox(), popover.boundingBox()]);
        // Popover is above the trigger.
        expect(popoverBox!.y + popoverBox!.height).toBeLessThanOrEqual(triggerBox!.y);
      }).toPass();
      await componentsPage.waitForStablePosition(popover);
      await componentsPage.visualRegression.takeScreenshot('mdc-popover-flip-top');

      await trigger.evaluate((element: HTMLElement) => {
        const { style } = element;
        style.top = '50px';
      });

      await expect(async () => {
        const [triggerBox, popoverBox] = await Promise.all([trigger.boundingBox(), popover.boundingBox()]);
        // Popover is below the trigger.
        expect(popoverBox!.y).toBeGreaterThanOrEqual(triggerBox!.y + triggerBox!.height);
      }).toPass();
      await componentsPage.waitForStablePosition(popover);
      await componentsPage.visualRegression.takeScreenshot('mdc-popover-flip-bottom');
    });
  });

  /**
   * disabled-aria-expanded ATTRIBUTE
   */
  await test.step('disabled-aria-expanded attribute for popover component', async () => {
    await ariaExpandedAttributeTestCases(componentsPage);
  });

  /**
   * ACCESSIBILITY
   */
  await test.step('accessibility for popover', async () => {
    const { popover: popoverInteractive, triggerButton: triggerButtonInteractive } = await setup({
      componentsPage,
      id: 'popover',
      triggerID: 'trigger-button',
      trigger: TRIGGER.CLICK,
      children: '<mdc-button>Interactive Popover</mdc-button>',
      interactive: true,
    });
    await triggerButtonInteractive.click();
    await expect(popoverInteractive).toBeVisible();
    await componentsPage.accessibility.checkForA11yViolations('popover-default');
  });

  /**
   * INTERACTIONS
   */
  await test.step('interactions for popover', async () => {
    await interactionsTestCases(componentsPage);
  });

  /**
   * USER STORIES
   */
  await test.step('user stories for popover', async () => {
    await userStoriesTestCases(componentsPage);
  });

  /**
   * VISUAL REGRESSION
   */
  await test.step('visual-regression for popover', async () => {
    await componentsPage.page.setViewportSize({ width: 600, height: 2100 });
    const visualPopover = await visualTestingSetup(componentsPage);

    await test.step('matches screenshot of popover', async () => {
      await componentsPage.visualRegression.takeScreenshot('mdc-popover', {
        element: visualPopover,
      });
    });
  });

  /**
   * DYNAMIC CONTENT
   */
  await test.step('popover handle dynamic content changes', async () => {
    await componentsPage.mount({
      html: `<div id="root">
            <div id="container"></div>
        </div>`,
      clearDocument: true,
    });

    type Utils = {
      $: (id: string) => HTMLElement;
      wait: (ms: number) => Promise<void>;
      rmById: (id: string) => void;
      createPopover: (attrs?: Record<string, string>) => void;
      createTrigger: () => void;
      init: () => void;
    };

    // Prepare script to add popover and trigger dynamically
    await componentsPage.page.evaluate(async () => {
      const w = window as typeof window & Utils;

      w.$ = id => document.getElementById(id)!;

      w.wait = (ms: number) =>
        new Promise(resolve => {
          setTimeout(resolve, ms);
        });

      w.rmById = (id: string) => {
        const el = w.$(id);
        if (el && el.parentNode) {
          el.parentNode.removeChild(el);
        }
      };

      w.createPopover = (attrs = {}) => {
        const container = w.$('container');
        if (container) {
          const popover = document.createElement('mdc-popover');
          popover.setAttribute('id', 'runtime-popover');
          popover.setAttribute('triggerid', 'runtime-trigger');
          Object.entries(attrs).forEach(([key, value]) => {
            popover.setAttribute(key, value);
          });
          popover.innerHTML = 'Runtime Popover Content';
          container.appendChild(popover);
        }
      };

      w.createTrigger = () => {
        const container = w.$('container');
        if (container) {
          const trigger = document.createElement('mdc-button');
          trigger.setAttribute('id', 'runtime-trigger');
          trigger.textContent = 'Runtime Trigger';
          container.appendChild(trigger);
        }
      };

      w.init = () => {
        w.$('root').innerHTML = `<div id="container"></div>`;
      };
    });

    const container = componentsPage.page.locator('#container');
    const popover = componentsPage.page.locator('#runtime-popover');
    const trigger = componentsPage.page.locator('#runtime-trigger');

    await test.step('popover created befor trigger', async () => {
      await componentsPage.page.evaluate(async () => {
        const w = window as typeof window & Utils;
        w.init();

        w.createPopover();
        await w.wait(100);
        w.createTrigger();
      });

      // Wait for the trigger to be available
      await expect(trigger).toBeVisible();

      // Click the trigger to open the popover
      await trigger.click();
      await expect(popover).toBeVisible();

      // Click the trigger again to close the popover
      await trigger.click();
      await expect(popover).not.toBeVisible();
    });

    await test.step('Remove and re-create popover', async () => {
      await componentsPage.page.evaluate(async () => {
        const w = window as typeof window & Utils;

        w.init();

        w.createTrigger();
        w.createPopover();
        w.rmById('runtime-popover');
        await w.wait(100);
        w.createPopover();
      });

      // Wait for the trigger to be available
      await expect(trigger).toBeVisible();

      // Click the trigger to open the popover
      await trigger.click();
      await expect(popover).toBeVisible();

      // Click the trigger again to close the popover
      await trigger.click();
      await expect(popover).not.toBeVisible();
    });

    await test.step('Remove and re-create trigger', async () => {
      await componentsPage.page.evaluate(async () => {
        const w = window as typeof window & Utils;

        w.init();

        w.createTrigger();
        w.createPopover();
        w.rmById('runtime-trigger');
        await w.wait(100);
        w.createTrigger();
      });

      // Wait for the trigger to be available
      await expect(trigger).toBeVisible();

      // Click the trigger to open the popover
      await trigger.click();
      await expect(popover).toBeVisible();

      // Click the trigger again to close the popover
      await trigger.click();
      await expect(popover).not.toBeVisible();
    });

    await test.step('Append to attribute mount and unmount the popover correctly', async () => {
      await componentsPage.page.evaluate(async () => {
        const w = window as typeof window & Utils;

        w.init();
        w.createTrigger();
        w.createPopover({ 'append-to': 'root' });
      });

      await expect(popover.evaluate(node => node.parentElement?.id)).resolves.toBe('root');
      await expect(container.locator('mdc-popoverportal')).toHaveCount(1);
      await expect(container.locator('mdc-popoverportal')).not.toBeVisible();

      await componentsPage.page.evaluate(async () => {
        const w = window as typeof window & Utils;

        w.rmById('container');
      });

      await expect(popover).toHaveCount(0);
      await expect(container.locator('mdc-popoverportal')).toHaveCount(0);
    });

    await test.step('Removing of appended popover will remove the corresponding portal element as well', async () => {
      await componentsPage.page.evaluate(() => {
        const w = window as typeof window & Utils;

        w.init();
        w.createTrigger();
        w.createPopover({ 'append-to': 'root' });
      });

      await expect(popover.evaluate(node => node.parentElement?.id)).resolves.toBe('root');
      await expect(container.locator('mdc-popoverportal')).toHaveCount(1);
      await expect(container.locator('mdc-popoverportal')).not.toBeVisible();

      await componentsPage.page.evaluate(() => {
        const w = window as typeof window & Utils;

        w.rmById('runtime-popover');
      });

      await expect(popover).toHaveCount(0);
      await expect(container.locator('mdc-popoverportal')).toHaveCount(0);
    });
  });
});
