import { ComponentsPage, test, expect } from '../../../config/playwright/setup';
import StickerSheet from '../../../config/playwright/setup/utils/Stickersheet';
import { KEYS } from '../../utils/keys';
import { ROLE } from '../../utils/roles';

import type Combobox from './combobox.component';

type SetupOptions = {
  componentsPage: ComponentsPage;
  id?: string;
  label?: string;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  'control-type'?: string;
  'data-aria-label'?: string;
  'validation-message'?: string;
  'help-text'?: string;
  'help-text-type'?: string;
  readonly?: boolean;
  value?: string;
  'no-result-text'?: string;
  'info-icon-aria-label'?: string;
  placement?: string;
  'popover-z-index'?: number;
  strategy?: string;
  boundary?: string;
  'backdrop-append-to'?: string;
  'auto-focus-on-mount'?: boolean;
  'toggletip-text'?: string;
  'toggletip-placement'?: string;
  'toggletip-strategy'?: string;
  'invalid-custom-value-text'?: string;
  filter?: string;
};

const defaultLabel = 'Top Countries list';
const defaultPlaceholder = 'Start typing to search';
const defaultOptions = [
  { value: 'argentina', label: 'Argentina' },
  { value: 'austria', label: 'Austria' },
  { value: 'australia', label: 'Australia' },
  { value: 'bangladesh', label: 'Bangladesh' },
  { value: 'brazil', label: 'Brazil' },
  { value: 'canada', label: 'Canada' },
];

const createOptionsMarkup = (
  options: Array<{ value: string; label: string; disabled?: boolean; selected?: boolean }>,
) => `
    <mdc-selectlistbox>${options
      .map(
        option =>
          `<mdc-option value="${option.value}" label="${option.label}" ${option.disabled ? 'disabled' : ''} ${option.selected ? 'selected' : ''}></mdc-option>`,
      )
      .join('\n')}</mdc-selectlistbox>
  `;

const setup = async (args: SetupOptions, isForm = false) => {
  const { componentsPage, ...restArgs } = args;

  await componentsPage.mount({
    html: `
      <div>
        ${isForm ? '<form>' : ''}
        <mdc-combobox
          ${restArgs.id ? `id="${restArgs.id}"` : ''}
          ${restArgs.label ? `label="${restArgs.label}"` : ''}
          ${restArgs.name ? `name="${restArgs.name}"` : ''}
          ${restArgs.placeholder ? `placeholder="${restArgs.placeholder}"` : ''}
          ${restArgs.disabled ? 'disabled' : ''}
          ${restArgs.required ? 'required' : ''}
          ${restArgs.readonly ? 'readonly' : ''}
          ${restArgs.value ? `value="${restArgs.value}"` : ''}
          ${restArgs['control-type'] ? `control-type="${restArgs['control-type']}"` : ''}
          ${restArgs['data-aria-label'] ? `data-aria-label="${restArgs['data-aria-label']}"` : 'data-aria-label="Combobox label"'}
          ${restArgs['validation-message'] ? `validation-message="${restArgs['validation-message']}"` : ''}
          ${restArgs['help-text'] ? `help-text="${restArgs['help-text']}"` : ''}
          ${restArgs['help-text-type'] ? `help-text-type="${restArgs['help-text-type']}"` : ''}
          ${restArgs['no-result-text'] ? `no-result-text="${restArgs['no-result-text']}"` : ''}
          ${restArgs['info-icon-aria-label'] ? `info-icon-aria-label="${restArgs['info-icon-aria-label']}"` : ''}
          ${restArgs.placement ? `placement="${restArgs.placement}"` : ''}
          ${restArgs['popover-z-index'] !== undefined ? `popover-z-index="${restArgs['popover-z-index']}"` : ''}
          ${restArgs.strategy ? `strategy="${restArgs.strategy}"` : ''}
          ${restArgs.boundary ? `boundary="${restArgs.boundary}"` : ''}
          ${restArgs['backdrop-append-to'] ? `backdrop-append-to="${restArgs['backdrop-append-to']}"` : ''}
          ${restArgs['auto-focus-on-mount'] ? 'auto-focus-on-mount' : ''}
          ${restArgs['toggletip-text'] ? `toggletip-text="${restArgs['toggletip-text']}"` : ''}
          ${restArgs['toggletip-placement'] ? `toggletip-placement="${restArgs['toggletip-placement']}"` : ''}
          ${restArgs['toggletip-strategy'] ? `toggletip-strategy="${restArgs['toggletip-strategy']}"` : ''}
          ${restArgs['invalid-custom-value-text'] ? `invalid-custom-value-text="${restArgs['invalid-custom-value-text']}"` : ''}
          ${restArgs.filter ? `filter="${restArgs.filter}"` : ''}
        >
          ${restArgs.options ? createOptionsMarkup(restArgs.options) : ''}
        </mdc-combobox>
        ${isForm ? '<mdc-button type="submit">Submit</mdc-button></form>' : ''}
        <mdc-button>Test</mdc-button>
      </div>
    `,
    clearDocument: true,
  });

  const combobox = componentsPage.page.locator('mdc-combobox');
  const input = combobox.locator(`[role="${ROLE.COMBOBOX}"]`);
  const dropdown = combobox.locator(`mdc-popover`);
  const options = combobox.locator(`[role="${ROLE.OPTION}"]`);
  const form = componentsPage.page.locator('form');

  if (isForm) {
    await form.waitFor();
  } else {
    await combobox.waitFor();
  }

  return {
    combobox,
    input,
    dropdown,
    options,
    getOptionByText: (text: string) => options.filter({ hasText: text }),
    form,
  };
};

test.describe('Combobox Feature Scenarios', () => {
  test('mdc-combobox', async ({ componentsPage }) => {
    /**
     * ATTRIBUTES
     */
    await test.step('attributes', async () => {
      await test.step('should show toggletip text if provided', async () => {
        const { combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'toggletip-text': 'This is a toggletip',
        });
        await expect(combobox).toHaveAttribute('toggletip-text', 'This is a toggletip');
      });

      await test.step('should set popover z-index if provided', async () => {
        const { combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'popover-z-index': 9999,
        });
        await expect(combobox).toHaveAttribute('popover-z-index', '9999');
      });

      await test.step('should set info icon aria label if provided', async () => {
        const { combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'info-icon-aria-label': 'Info label',
        });
        await expect(combobox).toHaveAttribute('info-icon-aria-label', 'Info label');
      });

      await test.step('should set toggletip placement if provided', async () => {
        const { combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'toggletip-placement': 'top-start',
        });
        await expect(combobox).toHaveAttribute('toggletip-placement', 'top-start');
      });

      await test.step('should set invalid custom value text if provided', async () => {
        const { combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'invalid-custom-value-text': 'Custom not allowed',
        });
        await expect(combobox).toHaveAttribute('invalid-custom-value-text', 'Custom not allowed');
      });

      await test.step('should render component when an option is removed from dom', async () => {
        const { combobox, options } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions, // default length is 6.
        });

        await componentsPage.page.evaluate(async () => {
          const combobox = document.getElementsByTagName('mdc-combobox')[0];
          combobox.getElementsByTagName('mdc-option')[0].remove();
        });

        await test.step('should render the component and options length get updated', async () => {
          await expect(combobox).toBeVisible();
          await expect(options).toHaveCount(5);
        });
      });
    });

    /**
     * VISUAL REGRESSION
     */
    await test.step('visual-regression', async () => {
      const markUpOptions = { createNewRow: true };
      const label = 'Type headquarters name';
      const comboboxSheet = new StickerSheet(componentsPage, 'mdc-combobox', 'padding: 0.25rem');
      comboboxSheet.setAttributes({ label, placeholder: 'Type and select an headquarters from the list' });
      await comboboxSheet.createMarkupWithCombination({}, markUpOptions);
      comboboxSheet.setAttributes({ label, placeholder: defaultPlaceholder });
      await comboboxSheet.createMarkupWithCombination({}, markUpOptions);
      comboboxSheet.setAttributes({
        label,
        placeholder: defaultPlaceholder,
        'help-text-type': 'success',
        'help-text': 'This is a success message',
      });
      await comboboxSheet.createMarkupWithCombination({}, markUpOptions);
      comboboxSheet.setAttributes({
        label,
        placeholder: defaultPlaceholder,
        'help-text-type': 'warning',
        'help-text': 'This is a warning message',
      });
      await comboboxSheet.createMarkupWithCombination({}, markUpOptions);
      comboboxSheet.setAttributes({
        label,
        placeholder: defaultPlaceholder,
        'help-text-type': 'error',
        'help-text': 'This is an error message',
      });
      await comboboxSheet.createMarkupWithCombination({}, markUpOptions);
      comboboxSheet.setAttributes({
        label,
        placeholder: defaultPlaceholder,
        disabled: true,
      });
      await comboboxSheet.createMarkupWithCombination({}, markUpOptions);
      comboboxSheet.setAttributes({
        label,
        placeholder: defaultPlaceholder,
        readonly: true,
      });
      await comboboxSheet.createMarkupWithCombination({}, markUpOptions);

      comboboxSheet.setAttributes({
        label: 'You are in a meeting',
        placeholder: 'Select an option',
      });
      comboboxSheet.setChildren(`
      <mdc-selectlistbox>
        <mdc-option prefix-icon="apps-bold" value="add-apps" selected label="Add apps"></mdc-option>
      </mdc-selectlistbox>
      `);
      await comboboxSheet.createMarkupWithCombination({}, markUpOptions);

      await comboboxSheet.mountStickerSheet();
      await test.step('matches screenshot of element', async () => {
        await componentsPage.visualRegression.takeScreenshot('mdc-combobox', {
          element: comboboxSheet.getWrapperContainer(),
        });
      });

      await test.step('should match the trigger width with fixed strategy', async () => {
        const { combobox, input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          strategy: 'fixed',
        });
        await combobox.evaluate((element: Combobox) => {
          element.parentElement!.style.setProperty('width', '300px');
        });

        await input.click();
        await expect(dropdown).toBeVisible();
        await componentsPage.waitForStablePosition(dropdown);

        await componentsPage.visualRegression.takeScreenshot('mdc-combobox-fixed-strategy', {
          assertionAfterSwitchingDirection: () => componentsPage.waitForStablePosition(dropdown),
        });
      });

      await test.step('should respect listbox width override with fixed strategy', async () => {
        const { combobox, input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          strategy: 'fixed',
        });
        await combobox.evaluate((element: Combobox) => {
          element.parentElement!.style.setProperty('width', '300px');
          element.style.setProperty('--mdc-combobox-listbox-width', '400px');
        });

        await input.click();
        await expect(dropdown).toBeVisible();
        await componentsPage.waitForStablePosition(dropdown);

        await componentsPage.visualRegression.takeScreenshot('mdc-combobox-fixed-strategy-listbox-width-override', {
          assertionAfterSwitchingDirection: () => componentsPage.waitForStablePosition(dropdown),
        });
      });
    });

    await test.step('accessibility attributes', async () => {
      await test.step('should have proper ARIA attributes', async () => {
        const { input } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        // Check input attributes
        await expect(input).toHaveAttribute('role', ROLE.COMBOBOX);
        await expect(input).toHaveAttribute('aria-haspopup', ROLE.LISTBOX);
        await expect(input).toHaveAttribute('aria-autocomplete', ROLE.LIST);
        await expect(input).toHaveAttribute('aria-expanded', 'false');

        // Check dropdown attributes when opened
        await input.click();
        await expect(input).toHaveAttribute('aria-expanded', 'true');
      });
    });

    /**
     * MOUSE INTERACTIONS
     */
    await test.step('mouse interactions', async () => {
      await test.step('should dispatch click event when clicked on combobox', async () => {
        const { combobox } = await setup({ componentsPage });
        const waitForClick = await componentsPage.waitForEvent(combobox, 'click');
        await combobox.click();
        await expect(waitForClick).toEventEmitted();
      });

      await test.step('should focus base input when opened via mouse click', async () => {
        const { combobox, input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        // Click the field container (mdc-input wrapper) to open.
        await combobox.locator('mdc-input').click();
        await expect(dropdown).toBeVisible();
        await expect(input).toBeFocused();
      });

      await test.step('should keep focus on base input after mouse selection', async () => {
        const { combobox, input, dropdown, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await combobox.locator('mdc-input').click();
        await expect(dropdown).toBeVisible();

        await getOptionByText('Australia').click();
        await expect(dropdown).not.toBeVisible();
        await expect(input).toHaveValue('Australia');
        await expect(input).toBeFocused();
      });

      await test.step('should dispatch click and focus events when clicked on combobox input', async () => {
        const { input } = await setup({ componentsPage });
        const waitForClick = await componentsPage.waitForEvent(input, 'click');
        const waitForFocus = await componentsPage.waitForEvent(input, 'focus');
        await input.click();
        await expect(waitForClick).toEventEmitted();
        await expect(waitForFocus).toEventEmitted();
      });

      await test.step('should dispatch input and change events when clicked on an combobox option', async () => {
        const { combobox, options } = await setup({
          componentsPage,
          options: defaultOptions,
        });
        await combobox.click();
        const waitForInput = await componentsPage.waitForEvent(combobox, 'input');
        const waitForChange = await componentsPage.waitForEvent(combobox, 'change');
        await options.first().click();
        await expect(waitForInput).toEventEmitted();
        await expect(waitForChange).toEventEmitted();
      });

      await test.step('should open dropdown when input is clicked', async () => {
        const { input, dropdown, options } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await input.click();
        await expect(dropdown).toBeVisible();
        await expect(options).toHaveCount(6);
      });

      await test.step('should close dropdown when clicking outside', async () => {
        const { input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await input.click();
        await expect(dropdown).toBeVisible();

        // Click outside the combobox
        await componentsPage.page.mouse.click(0, 0);
        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should select an option when clicked', async () => {
        const { input, dropdown, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await input.click();
        const option = getOptionByText('Australia');
        await option.click();

        await expect(input).toHaveValue('Australia');
        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should not show disabled options when an option is selected', async () => {
        const disabledOptionsList = defaultOptions.map(option =>
          option.value === 'austria' ? { ...option, disabled: true } : option,
        );
        const { input, dropdown, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: disabledOptionsList,
        });
        await input.click();
        await expect(dropdown).toBeVisible();
        const australiaOption = getOptionByText('Australia');
        await australiaOption.click(); // select Australia
        await expect(dropdown).not.toBeVisible();
        await expect(input).toHaveValue('Australia');
        await input.click();
        await expect(dropdown).toBeVisible();
        const austriaOption = getOptionByText('Austria');
        await expect(austriaOption).not.toBeVisible();
      });
    });

    /**
     * KEYBOARD INTERACTIONS
     */
    await test.step('keyboard interactions', async () => {
      await test.step('should dispatch focus event when focus moves to combobox', async () => {
        const { input } = await setup({ componentsPage });
        const waitForFocus = await componentsPage.waitForEvent(input, 'focus');
        await componentsPage.actionability.pressTab();
        await expect(waitForFocus).toEventEmitted();
      });

      await test.step('should dispatch input and keydown events when characters are typed', async () => {
        const { input } = await setup({ componentsPage });
        await componentsPage.actionability.pressTab();
        const waitForInput = await componentsPage.waitForEvent(input, 'input');
        const waitForKeyDown = await componentsPage.waitForEvent(input, 'keydown');
        await input.press('a');
        await expect(waitForInput).toEventEmitted();
        await expect(waitForKeyDown).toEventEmitted();
        await input.press('b');
        await expect(waitForInput).toEventEmitted();
        await expect(waitForKeyDown).toEventEmitted();
      });

      await test.step('should open dropdown with ArrowDown key', async () => {
        const { input, dropdown, options } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.press(KEYS.ARROW_DOWN);

        await expect(dropdown).toBeVisible();
        await expect(options.first()).toHaveAttribute('aria-selected', 'true');
      });

      await test.step('should navigate options with arrow keys', async () => {
        const { input, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.press(KEYS.ARROW_DOWN); // Open dropdown

        // Navigate down twice
        await input.press(KEYS.ARROW_DOWN);
        await expect(getOptionByText('Austria')).toHaveAttribute('aria-selected', 'true');

        await input.press(KEYS.ARROW_DOWN);
        await expect(getOptionByText('Australia')).toHaveAttribute('aria-selected', 'true');
        await expect(getOptionByText('Austria')).not.toHaveAttribute('aria-selected', 'true');

        // Navigate back up
        await input.press(KEYS.ARROW_UP);
        await expect(getOptionByText('Austria')).toHaveAttribute('aria-selected', 'true');
      });

      await test.step('should filter options when typing', async () => {
        const { input, options } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.fill('aus');

        const visibleOptions = options.filter({ visible: true });
        await expect(visibleOptions).toHaveCount(2);
        await expect(visibleOptions.first()).toContainText('Austria');
        await expect(visibleOptions.last()).toContainText('Australia');
      });

      await test.step('should select an option with Enter key', async () => {
        const { input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.press(KEYS.ARROW_DOWN); // Open dropdown
        await input.press(KEYS.ARROW_DOWN); // Move to first option
        await input.press(KEYS.ENTER); // Select option

        await expect(input).toHaveValue('Austria');
        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should close dropdown with Escape key', async () => {
        const { input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.press(KEYS.ARROW_DOWN); // Open dropdown
        await input.press(KEYS.ESCAPE); // Close dropdown

        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should close dropdown only when the combobox is inside a popover and Escape key is pressed', async () => {
        const popoverId = 'test-popover';
        const triggerId = 'popover-trigger';

        await componentsPage.mount({
          html: `
            <div>
              <mdc-button id="${triggerId}" aria-label="Open Popover">Open Popover</mdc-button>
              <mdc-popover
                id="${popoverId}"
                triggerID="${triggerId}"
                trigger="click"
                visible="true"
                hide-on-escape="false"
                interactive="true"
                aria-label="Popover containing combobox"
              >
                <mdc-combobox
                  label="${defaultLabel}"
                  placeholder="${defaultPlaceholder}"
                >
                  ${createOptionsMarkup(defaultOptions)}
                </mdc-combobox>
              </mdc-popover>
            </div>
          `,
          clearDocument: true,
        });

        const popover = componentsPage.page.locator(`#${popoverId}`);
        const combobox = popover.locator('mdc-combobox');
        const input = combobox.locator(`[role="${ROLE.COMBOBOX}"]`);
        const comboboxDropdown = combobox.locator('mdc-popover');

        await popover.waitFor();
        await combobox.waitFor();
        await expect(popover).toBeVisible();
        await input.click();
        await expect(comboboxDropdown).toBeVisible();
        await input.press(KEYS.ESCAPE);

        // Verify that combobox dropdown is closed but popover remains open
        await expect(comboboxDropdown).not.toBeVisible();
        await expect(popover).toBeVisible();
      });

      await test.step('should clear input text with Escape key', async () => {
        const { input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.fill('aus');
        await input.press(KEYS.ARROW_DOWN); // Open dropdown
        await input.press(KEYS.ESCAPE); // Close dropdown

        await expect(dropdown).not.toBeVisible();
        await input.press(KEYS.ESCAPE); // Clear input text
        await expect(input).toHaveValue('');
      });

      await test.step('should leave the combobox with valid input text using the keyboard', async () => {
        const { input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.fill('aus');
        await expect(dropdown).toBeVisible();
        await componentsPage.actionability.pressTab();

        await expect(input).toHaveValue('aus');
        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should update to current selected option when navigating and tabbing with valid input', async () => {
        const { input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.fill('aus');
        await input.press(KEYS.ARROW_DOWN); // Select the first option
        await input.press(KEYS.TAB); // Then tab away

        await expect(input).toHaveValue('Austria');
        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should keep invalid input when tabbing away', async () => {
        const { input, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.fill('as');
        await expect(dropdown).not.toBeVisible();

        await input.press(KEYS.TAB);

        await expect(input).toHaveValue('as');
        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should select focused option when tabbing away', async () => {
        const { input, dropdown, options } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.press(KEYS.ARROW_DOWN); // Open dropdown and focus first option

        // Verify first option is focused
        const firstOption = options.first();
        await expect(firstOption).toHaveAttribute('aria-selected', 'true');
        await input.press(KEYS.TAB);

        await expect(input).toHaveValue('Argentina');
        await expect(dropdown).not.toBeVisible();
      });
    });

    /**
     * KEYBOARD NAVIGATION WITH INPUT
     */
    await test.step('keyboard navigation with input', async () => {
      await test.step('should handle typing while navigating options', async () => {
        const { input, dropdown, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        // Initial setup - open dropdown and type 'b'
        await input.focus();
        await input.press('b');

        // Verify dropdown shows 'Bangladesh' and 'Brazil'
        const brazilOption = getOptionByText('Brazil');
        const bangladeshOption = getOptionByText('Bangladesh');

        await expect(dropdown).toBeVisible();
        await expect(brazilOption).toBeVisible();
        await expect(bangladeshOption).toBeVisible();

        // First arrow down - focus should move to 'Bangladesh'
        await input.press(KEYS.ARROW_DOWN);
        await expect(bangladeshOption).toHaveAttribute('aria-selected', 'true');

        // Second arrow down - focus should move to 'Brazil'
        await input.press(KEYS.ARROW_DOWN);
        await expect(brazilOption).toHaveAttribute('aria-selected', 'true');

        // Type 'a' - should update input to 'ba' and filter options
        await input.press('a');
        await expect(input).toHaveValue('ba');

        // Verify only 'Bangladesh' is shown
        await expect(brazilOption).not.toBeVisible();
        await expect(bangladeshOption).toBeVisible();

        // Arrow down should focus 'Bangladesh'
        await input.press(KEYS.ARROW_DOWN);
        await expect(bangladeshOption).toHaveAttribute('aria-selected', 'true');

        // Press Enter to select
        await input.press(KEYS.ENTER);

        // Verify selection and dropdown state
        await expect(input).toHaveValue('Bangladesh');
        await expect(dropdown).not.toBeVisible();
        await expect(input).toBeFocused();
      });

      await test.step('should show no-result-text when no options match', async () => {
        const { input, options, combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'no-result-text': 'No results found',
        });

        await componentsPage.actionability.pressTab();
        await input.fill('xyz');

        const visibleOptions = options.filter({ visible: true });
        await expect(visibleOptions).toHaveCount(0);
        // Should show no-result-text
        await expect(combobox.locator('[part="no-result-text"]')).toContainText('No results found');
      });

      await test.step('should close popover on Tab when no results match', async () => {
        const { input, options, combobox, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'no-result-text': 'No results found',
        });

        await componentsPage.actionability.pressTab();
        await input.fill('invalid');

        // Verify no matching options are visible
        const visibleOptions = options.filter({ visible: true });
        await expect(visibleOptions).toHaveCount(0);

        // Verify the no-result-text is shown (popover is open)
        await expect(combobox.locator('[part="no-result-text"]')).toContainText('No results found');
        await expect(dropdown).toBeVisible();

        // Press Tab to leave the combobox
        await componentsPage.actionability.pressTab();
        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should type and select an option using keyboard when uncontrolled', async () => {
        const { combobox, input, dropdown, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'control-type': 'uncontrolled',
        });
        const waitForInput = await componentsPage.waitForEvent(input, 'input');

        await input.focus();
        await input.fill('bangla');
        await expect(waitForInput).toEventEmitted();
        await expect(dropdown).toBeVisible();
        await expect(getOptionByText('Bangladesh')).toBeVisible();
        await input.press(KEYS.ARROW_DOWN); // Focus the first option
        await input.press(KEYS.ENTER); // Select option

        await expect(combobox).toHaveAttribute('value', 'bangladesh');
        await expect(input).toHaveValue('Bangladesh');
        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should type and not select an option using keyboard when controlled', async () => {
        const { combobox, input } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'control-type': 'controlled',
        });
        const waitForInput = await componentsPage.waitForEvent(input, 'input');
        await input.focus();
        await input.press('b');
        await expect(waitForInput).toEventEmitted();
        await input.press('r');
        await expect(waitForInput).toEventEmitted();
        await input.press('a');
        await expect(waitForInput).toEventEmitted();

        await expect(input).not.toHaveValue('Bangladesh');
        await expect(combobox).not.toHaveAttribute('value', 'bangladesh');
      });

      await test.step('should select an option when the control type is uncontrolled', async () => {
        const { input, combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'control-type': 'uncontrolled',
        });
        const waitForInput = await componentsPage.waitForEvent(combobox, 'input');
        const waitForChange = await componentsPage.waitForEvent(combobox, 'change');
        await componentsPage.actionability.pressTab();
        await componentsPage.page.keyboard.press(KEYS.ARROW_DOWN); // Open dropdown
        await componentsPage.page.keyboard.press(KEYS.ENTER); // Select first option
        await expect(combobox).toHaveAttribute('value', 'argentina');
        await expect(input).toHaveValue('Argentina');
        await expect(waitForInput).toEventEmitted();
        await expect(waitForChange).toEventEmitted();
      });

      await test.step('should not select an option when the control type is controlled', async () => {
        const { input, combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'control-type': 'controlled',
          value: 'canada',
        });
        const waitForChange = await componentsPage.waitForEvent(combobox, 'change');
        await componentsPage.actionability.pressTab();
        await componentsPage.page.keyboard.press(KEYS.BACKSPACE); // Clear the input to show all options
        await componentsPage.page.keyboard.press(KEYS.ARROW_DOWN); // Open dropdown
        await componentsPage.page.keyboard.press(KEYS.ENTER); // Select first option
        await expect(combobox).not.toHaveAttribute('value', 'austria');
        await expect(input).not.toHaveValue('austria');
        // The previously set value should remain unless it is updated programmatically (or via parent)
        await expect(combobox).toHaveAttribute('value', 'canada');
        await expect(input).toHaveValue('');
        await expect(waitForChange).toEventEmitted();
      });

      await test.step('should reflect parent value changes in controlled mode', async () => {
        const { input, combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'control-type': 'controlled',
          value: 'canada',
        });

        // Change the value programmatically
        await componentsPage.page.evaluate(() => {
          const combobox = document.querySelector('mdc-combobox') as Combobox;
          combobox.value = 'brazil';
        });

        await expect(combobox).toHaveAttribute('value', 'brazil');
        await expect(input).toHaveValue('Brazil');
      });

      await test.step('should allow selecting the same option again after editing input in controlled mode (parent-controlled value)', async () => {
        const { input, dropdown, combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'control-type': 'controlled',
          value: 'canada',
          id: 'combobox-controlled-reselect',
        });

        await componentsPage.page.evaluate(() => {
          const cb = document.querySelector('mdc-combobox[id="combobox-controlled-reselect"]') as Combobox;
          if (!cb) return;

          cb.addEventListener('change', (event: any) => {
            // Simulate a controlled parent: on change, set value from emitted detail.
            cb.setAttribute('value', event.detail.value);
          });
        });

        // Clear the default value shown in the input (Canada)
        await input.click();
        await input.fill('');
        await expect(input).toHaveValue('');

        // Type "Aust" and select Austria via ArrowDown + Enter
        await input.fill('Aust');
        await input.press(KEYS.ARROW_DOWN);
        await input.press(KEYS.ENTER);

        await expect(combobox).toHaveAttribute('value', 'austria');
        await expect(input).toHaveValue('Austria');
        await expect(dropdown).not.toBeVisible();

        // Remove 2 characters: "Austria" -> "Austr"
        await input.press(KEYS.BACKSPACE);
        await input.press(KEYS.BACKSPACE);
        await expect(input).toHaveValue('Austr');

        // Select Austria again via ArrowDown + Enter
        await input.press(KEYS.ARROW_DOWN);
        await input.press(KEYS.ENTER);

        // Value should remain Austria (parent-controlled), and input should re-commit the full label.
        await expect(combobox).toHaveAttribute('value', 'austria');
        await expect(input).toHaveValue('Austria');
        await expect(dropdown).not.toBeVisible();
      });
    });

    /**
     * FORM HANDLING
     */
    await test.step('form handling', async () => {
      await test.step('combobox in form should be validated when required and form is submitted', async () => {
        const { form, combobox, dropdown } = await setup(
          {
            componentsPage,
            label: defaultLabel,
            placeholder: defaultPlaceholder,
            options: defaultOptions,
            required: true,
          },
          true,
        );

        await form.evaluate((formElement: HTMLFormElement) => {
          formElement.addEventListener('submit', event => event.preventDefault());
        });

        const formSubmitButton = form.locator('mdc-button[type="submit"]');
        // Try to submit the form without making any selection
        await formSubmitButton.click();

        // Check if validation message is shown
        const validationMessage = await combobox.evaluate(element => {
          const combobox = element as HTMLInputElement;
          return combobox.validationMessage;
        });

        expect(validationMessage).not.toBe('');

        // click outside to make sure the validation message is not shown anymore before proceeding
        await componentsPage.page.mouse.click(0, 0);

        // Now select an option and verify form can be submitted
        await combobox.click();
        await combobox.locator('mdc-option').nth(1).click();

        // Verify the selected value and popover is closed
        await expect(dropdown).not.toBeVisible();
        await expect(combobox).toHaveAttribute('value', 'austria');

        // Try to submit the form again
        await formSubmitButton.click();

        // Now form should be valid
        const isFormValid = await form.evaluate((formEl: HTMLFormElement) => formEl.checkValidity());

        expect(isFormValid).toBe(true);
      });

      await test.step('should maintain validation state after form reset', async () => {
        const customMessage = 'Please select your headquarters location';

        const { form, combobox, input, dropdown } = await setup(
          {
            componentsPage,
            label: defaultLabel,
            placeholder: defaultPlaceholder,
            options: defaultOptions,
            required: true,
            name: 'headquarters',
            'validation-message': customMessage,
          },
          true,
        );

        // Add reset button to the form
        await componentsPage.page.evaluate(() => {
          const resetButton = document.createElement('mdc-button');
          resetButton.setAttribute('type', 'reset');
          resetButton.setAttribute('size', '24');
          resetButton.setAttribute('variant', 'secondary');
          resetButton.textContent = 'Reset';
          document.querySelector('form')?.appendChild(resetButton);
        });

        const submitButton = form.locator('mdc-button[type="submit"]');
        const resetButton = form.locator('mdc-button[type="reset"]');

        // First select an option
        await input.click();
        await input.fill('aus');
        await expect(dropdown).toBeVisible();
        await combobox.locator('mdc-option').nth(1).click();

        // Verify the selected value
        await expect(combobox).toHaveAttribute('value', 'austria');

        // Reset the form
        await resetButton.click();

        // Verify the selection has been cleared
        const comboboxTextContent = await input.getAttribute('placeholder');
        expect(comboboxTextContent?.trim()).toBe(defaultPlaceholder);

        // Try to submit the form and check that it requires a selection
        await submitButton.click();

        // Check that the form is still invalid
        const isFormValid = await form.evaluate((formEl: HTMLFormElement) => formEl.checkValidity());
        expect(isFormValid).toBe(false);

        // Check if custom validation message is still displayed after reset
        const inputEl = combobox.locator('input[part="internal-native-input"]');
        const validationMessage = await inputEl.evaluate(element => {
          const input = element as HTMLInputElement;
          return input.validationMessage;
        });

        expect(validationMessage).toBe(customMessage);
      });
    });

    /**
     * INTERACTIONS
     */
    await test.step('interactions', async () => {
      await test.step('selected option should be updated when changing the value attribute programmatically', async () => {
        const { input, combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          value: 'austria',
          id: 'combobox-value-change',
        });

        await test.step('should update selected option when value attribute is changed from austria to australia', async () => {
          await componentsPage.page.evaluate(() => {
            const combobox = document.querySelector('mdc-combobox[id="combobox-value-change"]') as Combobox;
            if (combobox) {
              combobox.value = 'australia';
            }
          });

          await expect(combobox).toHaveAttribute('value', 'australia');
          await expect(combobox.locator('mdc-option').nth(2)).toHaveAttribute('selected');
        });

        await test.step('should not update value when an invalid value is passed', async () => {
          await componentsPage.page.evaluate(() => {
            const combobox = document.querySelector('mdc-combobox[id="combobox-value-change"]') as Combobox;
            if (combobox) {
              combobox.value = 'invalid-option';
            }
          });

          await expect(combobox).toHaveAttribute('value', 'australia');
          await expect(combobox.locator('mdc-option').nth(2)).toHaveAttribute('selected');
          await expect(input).toHaveAttribute('placeholder', defaultPlaceholder);
        });

        await test.step('should reset to placeholder when an invalid value is passed and no option is selected', async () => {
          const { input, combobox, options } = await setup({
            componentsPage,
            label: defaultLabel,
            placeholder: defaultPlaceholder,
            options: defaultOptions,
            id: 'combobox-value-change',
          });
          await componentsPage.page.evaluate(() => {
            const combobox = document.querySelector('mdc-combobox[id="combobox-value-change"]') as Combobox;
            if (combobox) {
              combobox.value = 'invalid-option';
            }
          });

          await expect(combobox).toHaveAttribute('value', '');
          expect(await options.locator('[selected]').count()).toBe(0);
          await expect(input).toHaveAttribute('placeholder', defaultPlaceholder);
        });
      });

      await test.step('should update the value attribute when an option is selected programmatically', async () => {
        const optionsWithSelected = defaultOptions.map(option =>
          option.value === 'austria' ? { ...option, selected: true } : option,
        );
        const { combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: optionsWithSelected,
        });

        await expect(combobox).toHaveAttribute('value', 'austria');
      });

      await test.step('should hide all non-selected options (including dynamically added) when controlled and dropdown opens', async () => {
        const { input, dropdown, options, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          'control-type': 'controlled',
          value: 'canada',
          id: 'combobox-controlled-dynamic-options',
        });

        await componentsPage.page.evaluate(() => {
          const combobox = document.querySelector(
            'mdc-combobox[id="combobox-controlled-dynamic-options"]',
          ) as HTMLElement | null;
          const selectListBox = combobox?.querySelector('mdc-selectlistbox');
          if (!selectListBox) return;

          const option1 = document.createElement('mdc-option');
          option1.setAttribute('value', 'china');
          option1.setAttribute('label', 'China');

          const option2 = document.createElement('mdc-option');
          option2.setAttribute('value', 'chile');
          option2.setAttribute('label', 'Chile');

          selectListBox.append(option1, option2);
        });

        await input.click();
        await expect(dropdown).toBeVisible();

        const visibleOptions = options.filter({ visible: true });
        await expect(visibleOptions).toHaveCount(1);
        await expect(getOptionByText('Canada')).toBeVisible();

        await expect(getOptionByText('Argentina')).toBeHidden();
        await expect(getOptionByText('Austria')).toBeHidden();
        await expect(getOptionByText('Australia')).toBeHidden();
        await expect(getOptionByText('Bangladesh')).toBeHidden();
        await expect(getOptionByText('Brazil')).toBeHidden();
        await expect(getOptionByText('China')).toBeHidden();
        await expect(getOptionByText('Chile')).toBeHidden();
      });

      await test.step('should update the value attribute when an option is selected programmatically', async () => {
        const { combobox } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          id: 'combobox-value-select',
        });
        await expect(combobox).toHaveAttribute('value', '');
        await componentsPage.page.evaluate(() => {
          const option = document.querySelector('mdc-option[value="brazil"]');
          if (option) {
            option.setAttribute('selected', 'true');
          }
        });
        await expect(combobox).toHaveAttribute('value', 'brazil');
      });

      await test.step('should clear selected attribute from all options when value is set to empty programmatically', async () => {
        const { input, combobox, options, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          id: 'combobox-clear-selection',
        });

        // Select an option via click
        await input.click();
        await getOptionByText('Brazil').click();
        await expect(combobox).toHaveAttribute('value', 'brazil');
        await expect(combobox.locator('mdc-option[value="brazil"]')).toHaveAttribute('selected');

        // Programmatically set the value to empty string
        await componentsPage.page.evaluate(() => {
          const combobox = document.querySelector('mdc-combobox[id="combobox-clear-selection"]') as Combobox;
          if (combobox) {
            combobox.value = '';
          }
        });

        // Expect no options have the selected attribute
        await expect(combobox).toHaveAttribute('value', '');
        expect(await options.locator('[selected]').count()).toBe(0);
      });

      await test.step('should not close combobox dropdown when warning popover is dismissed via stack group', async () => {
        await componentsPage.mount({
          html: `
            <mdc-dialog visible style="width: 40rem; height: 40rem;" aria-label="dialog" close-button-aria-label="close dialog">
              <div slot="dialog-body">
                <mdc-combobox
                  style="width: 15rem;"
                  label="Select a country"
                  data-aria-label="Select a country"
                  placeholder="Start typing"
                  value="brazil"
                  id="combo-23"
                >
                  ${createOptionsMarkup(defaultOptions)}
                </mdc-combobox>
                <br />
                <mdc-button id="reset-button">Reset Value!</mdc-button>
                <mdc-popover
                  stack-group-name="warning-overlay"
                  id="popover-23"
                  show-arrow
                  placement="bottom"
                  triggerID="combo-23"
                  trigger="manual"
                  style="width: 18rem;"
                >
                  This is a warning popover.
                </mdc-popover>
              </div>
            </mdc-dialog>
          `,
          clearDocument: true,
        });

        // Set up event handlers (replicating the Playground story's script)
        await componentsPage.page.evaluate(() => {
          const popover = document.querySelector('mdc-popover[id="popover-23"]');
          const combobox = document.querySelector('mdc-combobox[id="combo-23"]');
          document.querySelector('mdc-button[id="reset-button"]')?.addEventListener('click', () => {
            combobox?.setAttribute('value', '');
            popover?.setAttribute('visible', '');
          });
          document.querySelector('mdc-combobox[id="combo-23"]')?.addEventListener('keydown', () => {
            popover?.removeAttribute('visible');
          });
        });

        const combobox = componentsPage.page.locator('mdc-combobox[id="combo-23"]');
        const input = combobox.locator(`[role="${ROLE.COMBOBOX}"]`);
        const comboboxDropdown = combobox.locator('mdc-popover');
        const warningPopover = componentsPage.page.locator('mdc-popover[id="popover-23"]');
        const resetButton = componentsPage.page.locator('mdc-button[id="reset-button"]');

        await combobox.waitFor();

        await expect(combobox).toHaveAttribute('value', 'brazil');
        await expect(warningPopover).not.toHaveAttribute('visible');

        // Click Reset button to clear value and show warning popover
        await resetButton.click();
        await expect(combobox).toHaveAttribute('value', '');
        await expect(warningPopover).toHaveAttribute('visible', '');

        // Focus combobox input and press ArrowDown to open dropdown
        await input.click();
        await componentsPage.page.keyboard.press(KEYS.ARROW_DOWN);

        // Warning popover should be closed (keydown handler removed visible attribute)
        await expect(warningPopover).not.toHaveAttribute('visible');

        // Combobox dropdown should still be visible (not cascaded by warning popover's removal)
        await expect(comboboxDropdown).toBeVisible();
      });

      await test.step('spatial navigation', async () => {
        const { input, options, dropdown } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          id: 'combobox-value-change',
        });

        await componentsPage.wrapElement({ wrapperTagName: 'mdc-spatialnavigationprovider' });
        const { keyboard } = componentsPage.page;

        // Move focus to select
        await keyboard.press(KEYS.ARROW_DOWN);

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(dropdown).not.toBeVisible();
        await keyboard.press(KEYS.ARROW_UP);
        await expect(dropdown).not.toBeVisible();

        // Open Select oly via ENTER key
        await componentsPage.page.keyboard.press(KEYS.ENTER);
        await expect(dropdown).toBeVisible();

        // Escape closes the dropdown
        await keyboard.press(KEYS.ESCAPE);
        await expect(dropdown).not.toBeVisible();

        await keyboard.press(KEYS.ENTER);
        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(options.nth(0)).toHaveAttribute('aria-selected', 'true');

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');

        await keyboard.press(KEYS.ARROW_DOWN);
        await expect(options.nth(2)).toHaveAttribute('aria-selected', 'true');

        await keyboard.press(KEYS.ARROW_UP);
        await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');

        await keyboard.press(KEYS.ARROW_UP);
        await expect(options.nth(0)).toHaveAttribute('aria-selected', 'true');

        // Select option via ENTER key
        await keyboard.press(KEYS.ENTER);
        await expect(input).toHaveValue('Argentina');
        await expect(dropdown).not.toBeVisible();
      });
    });

    /**
     * FILTER
     */
    await test.step('filter', async () => {
      await test.step('should show all options regardless of typed text when filter is "none"', async () => {
        const { input, options } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          filter: 'none',
        });

        await componentsPage.actionability.pressTab();
        await input.fill('xyz');

        const visibleOptions = options.filter({ visible: true });
        await expect(visibleOptions).toHaveCount(6);
      });

      await test.step('should still allow selecting an option when filter is "none"', async () => {
        const { input, dropdown, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          filter: 'none',
        });

        await input.click();
        await expect(dropdown).toBeVisible();
        await getOptionByText('Brazil').click();

        await expect(input).toHaveValue('Brazil');
        await expect(dropdown).not.toBeVisible();
      });

      await test.step('should show all options after typing partial text when filter is "none"', async () => {
        const { input, options } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          filter: 'none',
        });

        await componentsPage.actionability.pressTab();
        await input.fill('aus');

        const visibleOptions = options.filter({ visible: true });
        await expect(visibleOptions).toHaveCount(6);
      });

      await test.step('should allow keyboard navigation across all options when filter is "none"', async () => {
        const { input, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
          filter: 'none',
        });

        await componentsPage.actionability.pressTab();
        await input.fill('b');

        await input.press(KEYS.ARROW_DOWN);
        await expect(getOptionByText('Argentina')).toHaveAttribute('aria-selected', 'true');

        await input.press(KEYS.ARROW_DOWN);
        await expect(getOptionByText('Austria')).toHaveAttribute('aria-selected', 'true');

        await input.press(KEYS.ENTER);
        await expect(input).toHaveValue('Austria');
      });

      await test.step('should filter options with default "match-starts-with" strategy', async () => {
        const { input, options } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.actionability.pressTab();
        await input.fill('aus');

        const visibleOptions = options.filter({ visible: true });
        await expect(visibleOptions).toHaveCount(2);
      });

      await test.step('should use a custom filter function when one is provided', async () => {
        const { input, options } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.page.evaluate(() => {
          const combobox = document.querySelector('mdc-combobox') as any;
          combobox.filter = (option: Element, inputValue: string) => {
            const label = option.getAttribute('label') || '';
            return label.toLowerCase().includes(inputValue.toLowerCase());
          };
        });

        await componentsPage.actionability.pressTab();
        await input.fill('ra');

        const visibleOptions = options.filter({ visible: true });
        // "Australia" (contains "ra"), "Brazil" (contains "ra")
        await expect(visibleOptions).toHaveCount(2);
      });

      await test.step('should allow selecting an option when a custom filter function is used', async () => {
        const { input, dropdown, options, getOptionByText } = await setup({
          componentsPage,
          label: defaultLabel,
          placeholder: defaultPlaceholder,
          options: defaultOptions,
        });

        await componentsPage.page.evaluate(() => {
          const combobox = document.querySelector('mdc-combobox') as any;
          combobox.filter = (option: Element, inputValue: string) => {
            const label = option.getAttribute('label') || '';
            return label.toLowerCase().includes(inputValue.toLowerCase());
          };
        });

        await input.click();
        await input.fill('zil');
        await expect(dropdown).toBeVisible();

        // Only "Brazil" contains "zil"
        const visibleOptions = options.filter({ visible: true });
        await expect(visibleOptions).toHaveCount(1);

        await getOptionByText('Brazil').click();
        await expect(input).toHaveValue('Brazil');
        await expect(dropdown).not.toBeVisible();
      });
    });

    /**
     * ACCESSIBILITY
     */
    await test.step('accessibility', async () => {
      await componentsPage.accessibility.checkForA11yViolations('combobox-default');
    });
  });
});
