/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
import { expect } from '@playwright/test';

import { ComponentsPage, test } from '../../../config/playwright/setup';
import StickerSheet from '../../../config/playwright/setup/utils/Stickersheet';
import { VALIDATION } from '../formfieldwrapper/formfieldwrapper.constants';
import { getHelperIcon } from '../formfieldwrapper/formfieldwrapper.utils';
import type { AutoCapitalizeType } from '../input/input.types';
import { KEYS } from '../../utils/keys';

import type { AutoCompleteType, WrapType } from './textarea.types';

type SetupOptions = {
  componentsPage: ComponentsPage;
  id?: string;
  value?: string;
  name?: string;
  rows?: number;
  cols?: number;
  wrap?: WrapType;
  placeholder?: string;
  required?: boolean;
  readonly?: boolean;
  disabled?: boolean;
  maxlength?: number;
  minlength?: number;
  maxCharacterLimit?: number;
  label?: string;
  helpText?: string;
  helpTextType?: string;
  autocapitalize?: AutoCapitalizeType;
  autofocus?: boolean;
  autocomplete?: AutoCompleteType;
  dirname?: string;
  dataAriaLabel?: string;
  resizable?: boolean;
  resizeButtonAriaLabel?: string;
  secondButtonForFocus?: boolean;
};

const setup = async (args: SetupOptions, isForm = false) => {
  const { componentsPage, ...restArgs } = args;
  await componentsPage.mount({
    html: `
    ${isForm ? '<form>' : ''}
    ${restArgs.secondButtonForFocus ? '<div id="wrapper">' : ''}
      <mdc-textarea
      id="${restArgs.id}"
      ${restArgs.value ? `value="${restArgs.value}"` : ''}
      ${restArgs.placeholder ? `placeholder="${restArgs.placeholder}"` : ''}
      ${restArgs.required ? 'required' : ''}
      ${restArgs.readonly ? 'readonly' : ''}
      ${restArgs.disabled ? 'disabled' : ''}
      ${restArgs.maxlength ? `maxlength="${restArgs.maxlength}"` : ''}
      ${restArgs.minlength ? `minlength="${restArgs.minlength}"` : ''}
      ${restArgs.rows ? `rows="${restArgs.rows}"` : ''}
      ${restArgs.cols ? `cols="${restArgs.cols}"` : ''}
      ${restArgs.wrap ? `wrap="${restArgs.wrap}"` : ''}
      ${restArgs.name ? `name="${restArgs.name}"` : ''}
      ${restArgs.maxCharacterLimit ? `max-character-limit="${restArgs.maxCharacterLimit}"` : ''}
      ${restArgs.label ? `label="${restArgs.label}"` : ''}
      ${restArgs.helpText ? `help-text="${restArgs.helpText}"` : ''}
      ${restArgs.helpTextType ? `help-text-type="${restArgs.helpTextType}"` : ''}
      ${restArgs.autocapitalize ? `autocapitalize="${restArgs.autocapitalize}"` : ''}
      ${restArgs.autofocus ? 'auto-focus-on-mount' : ''}
      ${restArgs.autocomplete ? `autocomplete="${restArgs.autocomplete}"` : ''}
      ${restArgs.dirname ? `dirname="${restArgs.dirname}"` : ''}
      ${restArgs.dataAriaLabel ? `data-aria-label="${restArgs.dataAriaLabel}"` : ''}
      ${restArgs.resizable ? 'resizable' : ''}
      ${restArgs.resizeButtonAriaLabel ? `resize-button-aria-label="${restArgs.resizeButtonAriaLabel}"` : ''}
      ></mdc-textarea>
      ${restArgs.secondButtonForFocus ? '<mdc-button>Second Button</mdc-button></div>' : ''}
    ${isForm ? '<mdc-button type="submit" size="24">Submit</mdc-button></form>' : ''}
    `,
    clearDocument: true,
  });
  if (isForm) {
    const form = componentsPage.page.locator('form');
    await form.waitFor();
    return form;
  }
  const textarea = componentsPage.page.locator('mdc-textarea');
  await textarea.waitFor();
  return textarea;
};

test.use({ viewport: { width: 800, height: 2000 } });
test('mdc-textarea', async ({ componentsPage }) => {
  /**
   * ATTRIBUTES
   */
  await test.step('attributes', async () => {
    const mdcTextarea = await setup({
      componentsPage,
      id: 'test-mdc-textarea',
      placeholder: 'Placeholder',
      label: 'Label',
      helpText: 'Help Text',
    });

    await test.step('attributes should be present on component', async () => {
      await expect(mdcTextarea).toHaveAttribute('placeholder', 'Placeholder');
      await expect(mdcTextarea).toHaveAttribute('label', 'Label');
      const label = mdcTextarea.locator('label');
      await expect(label).toHaveText('Label');
      await expect(mdcTextarea).toHaveAttribute('help-text', 'Help Text');
      const helpText = mdcTextarea.locator('mdc-text[part="help-text"]');
      await expect(helpText).toHaveText('Help Text');
    });

    await test.step('attributes rows should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { rows: '5' });
      await expect(mdcTextarea).toHaveAttribute('rows', '5');
      await componentsPage.removeAttribute(mdcTextarea, 'rows');
    });

    await test.step('attributes cols should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { cols: '5' });
      await expect(mdcTextarea).toHaveAttribute('cols', '5');
      await componentsPage.removeAttribute(mdcTextarea, 'cols');
    });

    await test.step('attributes max-character-limit should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { 'max-character-limit': '100' });
      await expect(mdcTextarea).toHaveAttribute('max-character-limit', '100');
      const characterCounter = mdcTextarea.locator('mdc-text[part="character-counter"]');
      await expect(characterCounter).toHaveText('0/100');
      await componentsPage.removeAttribute(mdcTextarea, 'max-character-counter');
    });

    await test.step('attributes wrap should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { wrap: 'hard' });
      await expect(mdcTextarea).toHaveAttribute('wrap', 'hard');
      await componentsPage.removeAttribute(mdcTextarea, 'wrap');
    });

    await test.step('attributes required should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { required: '' });
      await expect(mdcTextarea).toHaveAttribute('required', '');
      await componentsPage.removeAttribute(mdcTextarea, 'required');
    });

    await test.step('attributes readonly should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { readonly: '' });
      await expect(mdcTextarea).toHaveAttribute('readonly');
      await componentsPage.removeAttribute(mdcTextarea, 'readonly');
    });

    await test.step('attributes disabled should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { disabled: '' });
      await expect(mdcTextarea).toHaveAttribute('disabled');
      await componentsPage.removeAttribute(mdcTextarea, 'disabled');
    });

    await test.step('attributes help-text-type should be present on component', async () => {
      for (const type of Object.values(VALIDATION)) {
        await componentsPage.setAttributes(mdcTextarea, { 'help-text-type': type });
        await expect(mdcTextarea).toHaveAttribute('help-text-type', type);
        const iconEl = mdcTextarea.locator('mdc-icon[part="helper-icon"]');
        const icon = getHelperIcon(type);
        if (icon) {
          await expect(iconEl).toHaveAttribute('name', icon);
        }
      }
      await componentsPage.removeAttribute(mdcTextarea, 'help-text-type');
    });

    await test.step('minlength and maxlength should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { maxlength: '10', minlength: '5' });
      await expect(mdcTextarea).toHaveAttribute('maxlength', '10');
      await expect(mdcTextarea).toHaveAttribute('minlength', '5');
      await componentsPage.removeAttribute(mdcTextarea, 'maxlength');
      await componentsPage.removeAttribute(mdcTextarea, 'minlength');
    });

    await test.step('attribute autofocus should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { 'auto-focus-on-mount': '' });
      await expect(mdcTextarea).toHaveAttribute('auto-focus-on-mount');
      await componentsPage.removeAttribute(mdcTextarea, 'auto-focus-on-mount');
    });

    await test.step('attribute autocapitalize should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { autocapitalize: 'sentences' });
      await expect(mdcTextarea).toHaveAttribute('autocapitalize', 'sentences');
      await componentsPage.removeAttribute(mdcTextarea, 'autocapitalize');
    });

    await test.step('attribute autocomplete should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { autocomplete: 'on' });
      await expect(mdcTextarea).toHaveAttribute('autocomplete', 'on');
      await componentsPage.removeAttribute(mdcTextarea, 'autocomplete');
    });

    await test.step('attribute dirname should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { dirname: 'ltr' });
      await expect(mdcTextarea).toHaveAttribute('dirname', 'ltr');
      await componentsPage.removeAttribute(mdcTextarea, 'dirname');
    });

    await test.step('attribute resizable should control resize button visibility', async () => {
      const resizeButton = mdcTextarea.locator('mdc-button[part="resize-button"]');
      await expect(resizeButton).toHaveCount(0);
      await componentsPage.setAttributes(mdcTextarea, { resizable: '' });
      await expect(resizeButton).toHaveCount(1);
      await expect(resizeButton).toBeVisible();
      await componentsPage.removeAttribute(mdcTextarea, 'resizable');
    });

    await test.step('attribute resize-button-aria-label should be present on component', async () => {
      await componentsPage.setAttributes(mdcTextarea, { resizable: '' });
      const resizeButton = mdcTextarea.locator('mdc-button[part="resize-button"]');
      await expect(resizeButton).toHaveAttribute('aria-label', '');
      await componentsPage.setAttributes(mdcTextarea, { 'resize-button-aria-label': 'Resize textarea' });
      await expect(mdcTextarea).toHaveAttribute('resize-button-aria-label', 'Resize textarea');
      await expect(resizeButton).toHaveAttribute('aria-label', 'Resize textarea');
      await componentsPage.removeAttribute(mdcTextarea, 'resize-button-aria-label');
      await componentsPage.removeAttribute(mdcTextarea, 'resizable');
    });
  });

  /**
   * VISUAL REGRESSION
   */
  await test.step('visual-regression', async () => {
    const attributes = {
      id: 'test-mdc-textarea',
      placeholder: 'Placeholder',
      label: 'Label',
      'help-text': 'Help Text',
      rows: 3,
      style: 'width: 135px',
      resizable: '',
      'resize-button-aria-label': 'Resize textarea',
    };
    const textareaStickerSheet = new StickerSheet(componentsPage, 'mdc-textarea');

    textareaStickerSheet.setAttributes(attributes);
    await textareaStickerSheet.createMarkupWithCombination({
      'help-text-type': VALIDATION,
    });

    // textarea field with rows set to 5 & width to 330px
    textareaStickerSheet.setAttributes({ ...attributes, rows: 5, style: 'width: 330px; margin-top: 0.5rem' });
    await textareaStickerSheet.createMarkupWithCombination({});

    // textarea field with max-character-limit set to 100
    textareaStickerSheet.setAttributes({
      ...attributes,
      'max-character-limit': 100,
      value: 'Example Text',
      style: 'width: 330px; margin-top: 0.5rem',
    });
    await textareaStickerSheet.createMarkupWithCombination({});

    // textarea field with max-character-limit set to 10 & value exceeding the limit
    textareaStickerSheet.setAttributes({
      ...attributes,
      'max-character-limit': 10,
      value: 'This is a long text',
      'help-text': 'Input must not exceed 10 characters',
      'help-text-type': 'error',
      style: 'width: 330px; margin-top: 0.5rem',
    });
    await textareaStickerSheet.createMarkupWithCombination({});

    // disabled textarea field with value
    textareaStickerSheet.setAttributes({
      ...attributes,
      value: 'Disabled',
      disabled: '',
      style: 'width: 330px; margin-top: 0.5rem',
      'toggletip-text': 'This is additional toggletip text that provides more context',
      'info-icon-aria-label': 'Additional information',
    });
    await textareaStickerSheet.createMarkupWithCombination({});

    // Short width test for word wrapping
    textareaStickerSheet.setAttributes({
      ...attributes,
      label: 'This is a very long label text that should wrap when constrained to a narrow width',
      style: 'width: 7.5rem; margin-top: 0.5rem',
      'toggletip-text': 'This is additional toggletip text that provides more context',
      'info-icon-aria-label': 'Additional information',
    });
    await textareaStickerSheet.createMarkupWithCombination({});

    // readonly textarea field with value
    textareaStickerSheet.setAttributes({
      ...attributes,
      value: 'Readonly value',
      readonly: '',
      style: 'width: 330px; margin-top: 0.5rem',
    });
    await textareaStickerSheet.createMarkupWithCombination({});

    // textarea that is marked required
    textareaStickerSheet.setAttributes({
      ...attributes,
      required: 'required',
      placeholder: 'Textarea is required',
      style: 'width: 330px; margin-top: 0.5rem',
    });
    await textareaStickerSheet.createMarkupWithCombination({});

    // textarea field with long help-text for word wrapping
    textareaStickerSheet.setAttributes({
      ...attributes,
      'help-text':
        'This is a very long help text that should wrap appropriately when the textarea has a constrained width to ensure readability',
      'help-text-type': 'info',
      style: 'width: 330px; margin-top: 0.5rem',
    });
    await textareaStickerSheet.createMarkupWithCombination({});

    await textareaStickerSheet.mountStickerSheet();
    const container = textareaStickerSheet.getWrapperContainer();

    await test.step('matches screenshot of element', async () => {
      await componentsPage.visualRegression.takeScreenshot('mdc-textarea', { element: container });
    });
  });

  /**
   * ACCESSIBILITY
   */
  await test.step('accessibility', async () => {
    await componentsPage.accessibility.checkForA11yViolations('textarea-default');
  });

  /**
   * INTERACTIONS
   */
  await test.step('interactions', async () => {
    const mdcTextarea = await setup({
      componentsPage,
      id: 'test-mdc-textarea',
      placeholder: 'Placeholder',
      label: 'Label',
      helpText: 'Help Text',
      resizable: true,
      secondButtonForFocus: true,
    });
    const textareaElement = mdcTextarea.locator('textarea');
    const resizeButton = mdcTextarea.locator('mdc-button[part="resize-button"]');

    // Helper function to simulate pointer drag on resize button
    const simulateResizeDrag = async (rowChange: number) => {
      const resizeBtn = mdcTextarea.locator('mdc-button[part="resize-button"]');
      const textareaEl = mdcTextarea.locator('textarea');

      const lineHeight = await textareaEl.evaluate(el => parseFloat(window.getComputedStyle(el).lineHeight));
      const box = await resizeBtn.boundingBox();
      if (!box) throw new Error('Resize button not found');

      const centerX = box.x + box.width / 2;
      const centerY = box.y + box.height / 2;

      await componentsPage.page.mouse.move(centerX, centerY);
      await componentsPage.page.mouse.down();
      await componentsPage.page.mouse.move(centerX, centerY + lineHeight * rowChange, { steps: 5 });
      await componentsPage.page.mouse.up();
    };

    await test.step('component should be focusable with tab', async () => {
      await componentsPage.actionability.pressTab();
      await expect(mdcTextarea).toBeFocused();
      await textareaElement.fill('test');
      await expect(textareaElement).toHaveValue('test');
      await componentsPage.actionability.pressTab();
      await expect(resizeButton).toBeFocused();
      await componentsPage.actionability.pressTab();
      await expect(mdcTextarea).not.toBeFocused();
    });

    await test.step('component should focus its textarea when focus() is called on the host', async () => {
      await mdcTextarea.evaluate((el: HTMLElement) => el.focus());
      await expect(textareaElement).toBeFocused();
    });

    await test.step('readonly component should be focusable with tab but not editable', async () => {
      await setup({ componentsPage, value: 'Readonly', readonly: true, resizable: true, secondButtonForFocus: true });
      await componentsPage.actionability.pressTab();
      await expect(mdcTextarea).toBeFocused();
      await expect(textareaElement).toHaveValue('Readonly');
      await textareaElement.press('A');
      await expect(textareaElement).toHaveValue('Readonly');
      await componentsPage.actionability.pressTab();
      await expect(resizeButton).not.toBeFocused();
      await expect(resizeButton).toBeDisabled();
      await componentsPage.actionability.pressTab();
      await expect(mdcTextarea).not.toBeFocused();
      await componentsPage.removeAttribute(mdcTextarea, 'readonly');
    });

    await test.step('component should not be focusable when disabled', async () => {
      await setup({ componentsPage, disabled: true, value: 'Disabled', resizable: true });
      await componentsPage.actionability.pressTab();
      await expect(mdcTextarea).not.toBeFocused();
      await expect(textareaElement).toHaveValue('Disabled');
      await expect(resizeButton).toBeDisabled();
      await componentsPage.removeAttribute(mdcTextarea, 'disabled');
    });

    await test.step('resize button should be functional with keyboard (ArrowUp/ArrowDown)', async () => {
      await setup({
        componentsPage,
        value: 'Test textarea',
        rows: 5,
        resizable: true,
        resizeButtonAriaLabel: 'Resize',
        secondButtonForFocus: true,
      });
      const resizeBtn = mdcTextarea.locator('mdc-button[part="resize-button"]');

      // Tab to textarea, then tab to resize button
      await componentsPage.actionability.pressTab();
      await expect(mdcTextarea).toBeFocused();
      await componentsPage.actionability.pressTab();
      await expect(resizeBtn).toBeFocused();

      // Press ArrowDown to increase rows
      await componentsPage.page.keyboard.press('ArrowDown');
      await expect(mdcTextarea).toHaveAttribute('rows', '6');
      await componentsPage.page.keyboard.press('ArrowDown');
      await expect(mdcTextarea).toHaveAttribute('rows', '7');

      // Press ArrowUp to decrease rows
      await componentsPage.page.keyboard.press('ArrowUp');
      await expect(mdcTextarea).toHaveAttribute('rows', '6');
      await componentsPage.page.keyboard.press('ArrowUp');
      await expect(mdcTextarea).toHaveAttribute('rows', '5');
    });

    await test.step('resize button keyboard interaction should not work when readonly', async () => {
      await setup({
        componentsPage,
        value: 'Readonly textarea',
        rows: 5,
        readonly: true,
        resizable: true,
        resizeButtonAriaLabel: 'Resize',
        secondButtonForFocus: true,
      });

      await componentsPage.actionability.pressTab();
      await expect(mdcTextarea).toBeFocused();
      await componentsPage.actionability.pressTab();
      // Should skip the disabled resize button
      await expect(mdcTextarea).not.toBeFocused();
      // Verify rows haven't changed
      await expect(mdcTextarea).toHaveAttribute('rows', '5');
      await componentsPage.removeAttribute(mdcTextarea, 'readonly');
    });

    await test.step('resize button should work with pointer/mouse drag', async () => {
      await setup({
        componentsPage,
        value: 'Test textarea',
        rows: 5,
        resizable: true,
        resizeButtonAriaLabel: 'Resize',
        secondButtonForFocus: true,
      });

      // Drag down by 2 line heights to increase rows
      await simulateResizeDrag(2);
      await expect(mdcTextarea).toHaveAttribute('rows', '7');
      // Drag up by 1 line height to decrease rows
      await simulateResizeDrag(-1);
      await expect(mdcTextarea).toHaveAttribute('rows', '6');
    });

    await test.step('resize button pointer interaction should not work when readonly', async () => {
      await setup({
        componentsPage,
        value: 'Readonly textarea',
        rows: 5,
        readonly: true,
        resizable: true,
        resizeButtonAriaLabel: 'Resize',
        secondButtonForFocus: true,
      });

      // Try to drag - should not change rows
      await simulateResizeDrag(2);
      await expect(mdcTextarea).toHaveAttribute('rows', '5');
      await componentsPage.removeAttribute(mdcTextarea, 'readonly');
    });

    await test.step('resize button pointer interaction should not work when disabled', async () => {
      await setup({
        componentsPage,
        value: 'Disabled textarea',
        rows: 5,
        disabled: true,
        resizable: true,
        resizeButtonAriaLabel: 'Resize',
        secondButtonForFocus: true,
      });

      // Try to drag - should not change rows
      await simulateResizeDrag(2);
      await expect(mdcTextarea).toHaveAttribute('rows', '5');
      await componentsPage.removeAttribute(mdcTextarea, 'disabled');
    });

    await test.step('component should have character counter when max-character-limit is set', async () => {
      await componentsPage.setAttributes(mdcTextarea, { 'max-character-limit': '10', value: '' });
      const characterCounter = mdcTextarea.locator('mdc-text[part="character-counter"]');
      await expect(characterCounter).toHaveText('0/10');
      await textareaElement.fill('This is a long text');
      await expect(textareaElement).toHaveValue('This is a long text');
      await expect(characterCounter).toHaveText('19/10');
      await componentsPage.removeAttribute(mdcTextarea, 'max-character-limit');
    });

    await test.step('component in form should be validated for required and maxlength when submitted', async () => {
      const form = await setup(
        {
          componentsPage,
          id: 'test-mdc-textarea',
          placeholder: 'Placeholder',
          required: true,
          maxlength: 10,
        },
        true,
      );

      const submitButton = form.locator('mdc-button[type="submit"]');
      await submitButton.click();
      const validationMessage = await textareaElement.evaluate(element => {
        const textarea = element as HTMLTextAreaElement;
        return textarea.validationMessage;
      });
      expect(validationMessage).toMatch(/fill (out|in) this field/i);
      await textareaElement.fill('This is a long text');
      await expect(textareaElement).toHaveValue('This is a ');
      await submitButton.click();
    });

    await test.step('component in form should be validated for max character limit', async () => {
      const form = await setup(
        {
          componentsPage,
          id: 'test-mdc-textarea',
          placeholder: 'Placeholder',
          required: true,
          maxCharacterLimit: 11,
          helpText: 'Input must not exceed 11 characters',
          helpTextType: 'error',
          value: 'This is a long text',
        },
        true,
      );

      const submitButton = form.locator('mdc-button[type="submit"]');
      await submitButton.click();
      const validationMessage = await textareaElement.evaluate(element => {
        const textarea = element as HTMLTextAreaElement;
        return textarea.validationMessage;
      });

      expect(validationMessage).toContain('Input must not exceed 11 characters');

      await textareaElement.fill('short text');
      await componentsPage.removeAttribute(mdcTextarea, 'help-text-type');
      await componentsPage.removeAttribute(mdcTextarea, 'help-text');
      await expect(textareaElement).toHaveValue('short text');
      expect(validationMessage).toContain('');
    });

    await test.step('should update help-text and help-text-type dynamically based on textarea validity (TextareaInsideFormWithHelpTextValidation)', async () => {
      await componentsPage.mount({
        html: `
          <form id="test-form" novalidate>
            <fieldset>
              <legend>Form Example With Dynamic Help Text</legend>
              <mdc-textarea
                id="test-mdc-textarea"
                name="tweet"
                label="Tweet"
                required
                max-character-limit="75"
                help-text="Please provide a valid tweet"
                help-text-type="default"
                placeholder="Write what's on your mind"
              ></mdc-textarea>
              <div style="display: flex; gap: 0.25rem; margin-top: 0.25rem">
                <mdc-button type="submit" size="24">Submit</mdc-button>
                <mdc-button type="reset" size="24" variant="secondary">Reset</mdc-button>
              </div>
            </fieldset>
          </form>
        `,
        clearDocument: true,
      });
      const form = componentsPage.page.locator('#test-form');
      const mdcTextarea = componentsPage.page.locator('mdc-textarea');
      const textareaEl = mdcTextarea.locator('textarea');
      const submitButton = form.locator('mdc-button[type="submit"]');
      const resetButton = form.locator('mdc-button[type="reset"]');
      const helpText = mdcTextarea.locator('mdc-text[part="help-text"]');

      // Add dynamic help-text handler to the form
      await form.evaluate(formEl => {
        formEl.addEventListener('submit', event => {
          event.preventDefault();
          const textarea = formEl.querySelector('mdc-textarea');
          const helpTextEl = textarea?.querySelector('mdc-text[part="help-text"]');
          const nativeTextarea = textarea?.shadowRoot?.querySelector('textarea');
          if (textarea && nativeTextarea) {
            const { value } = nativeTextarea;
            const maxCharLimit = Number(textarea.getAttribute('max-character-limit')) || 75;
            if (!value) {
              textarea.setAttribute('help-text', 'Tweet is required');
              textarea.setAttribute('help-text-type', 'error');
              if (helpTextEl) helpTextEl.textContent = 'Tweet is required';
            } else if (value.length > maxCharLimit) {
              textarea.setAttribute('help-text', `Tweet must not exceed ${maxCharLimit} characters`);
              textarea.setAttribute('help-text-type', 'error');
              if (helpTextEl) helpTextEl.textContent = `Tweet must not exceed ${maxCharLimit} characters`;
            } else if (value.length < 5) {
              textarea.setAttribute('help-text', 'Tweet must be at least 5 characters');
              textarea.setAttribute('help-text-type', 'error');
              if (helpTextEl) helpTextEl.textContent = 'Tweet must be at least 5 characters';
            } else {
              textarea.setAttribute('help-text', 'Looks good!');
              textarea.setAttribute('help-text-type', 'success');
              if (helpTextEl) helpTextEl.textContent = 'Looks good!';
            }
          }
        });
        formEl.addEventListener('reset', () => {
          const textarea = formEl.querySelector('mdc-textarea');
          const helpTextEl = textarea?.querySelector('mdc-text[part="help-text"]');
          if (textarea) {
            textarea.setAttribute('help-text', 'Please provide a valid tweet');
            textarea.setAttribute('help-text-type', 'default');
            if (helpTextEl) helpTextEl.textContent = 'Please provide a valid tweet';
          }
        });
      });

      // Helper to check help-text and help-text-type
      async function expectHelpText(text: string, type: string) {
        await expect(helpText).toHaveText(text);
        await expect(mdcTextarea).toHaveAttribute('help-text-type', type);
      }

      // 1. Submit with empty textarea
      await componentsPage.actionability.pressTab();
      await expect(textareaEl).toBeFocused();
      await submitButton.click();
      await expectHelpText('Tweet is required', 'error');

      // 2. Fill below min length
      await textareaEl.fill('1234');
      await submitButton.click();
      await expectHelpText('Tweet must be at least 5 characters', 'error');

      // 3. Fill above max character limit
      await textareaEl.fill('A'.repeat(80));
      await submitButton.click();
      await expectHelpText('Tweet must not exceed 75 characters', 'error');

      // 4. Fill valid tweet
      await textareaEl.fill('Momentum rocks!');
      await submitButton.click();
      await expectHelpText('Looks good!', 'success');

      // 5. Reset form and check help-text resets
      await resetButton.click();
      await expectHelpText('Please provide a valid tweet', 'default');
    });

    await test.step('spatial navigation', async () => {
      const mdcTextarea = await setup({
        componentsPage,
        id: 'test-mdc-textarea',
        placeholder: 'Placeholder',
        label: 'Label',
        helpText: 'Help Text',
        resizable: true,
        secondButtonForFocus: true,
      });
      await componentsPage.wrapElement({ wrapperTagName: 'mdc-spatialnavigationprovider' });
      const { keyboard } = componentsPage.page;

      await keyboard.press(KEYS.ARROW_DOWN);
      await expect(mdcTextarea.locator('textarea')).toBeFocused();

      await keyboard.press(KEYS.ARROW_RIGHT);
      const resizeBtn = mdcTextarea.locator('mdc-button[part="resize-button"]');
      await expect(resizeBtn).toBeFocused();

      // Press ArrowDown twice to increase rows
      await expect(mdcTextarea).toHaveAttribute('rows', '5');
      await keyboard.press(KEYS.ARROW_DOWN);
      await keyboard.press(KEYS.ARROW_DOWN);
      await expect(mdcTextarea).toHaveAttribute('rows', '7');

      // Need 2 left to leave the resize button
      await keyboard.press(KEYS.ARROW_LEFT);
      await keyboard.press(KEYS.ARROW_LEFT);
      await expect(componentsPage.page.getByText('Second Button')).toBeFocused();
    });
  });
});

test('mdc-textarea input updates the host and form value before the host listener; change remains a separate commit event', async ({
  componentsPage,
}) => {
  const form = await setup(
    { componentsPage, id: 'test-mdc-textarea', name: 'description', label: 'Description' },
    true,
  );
  const host = componentsPage.page.locator('mdc-textarea');
  const textarea = host.locator('textarea');

  await host.evaluate(element => {
    type EventRecord = { type: string; value: string; formValue: string | null; targetIsHost: boolean };
    const hostElement = element as HTMLElement & { eventLog: EventRecord[]; value: string };
    hostElement.eventLog = [];
    const recordEvent = (event: Event) => {
      const formElement = hostElement.closest('form');
      hostElement.eventLog.push({
        type: event.type,
        value: hostElement.value,
        formValue: formElement ? (new FormData(formElement).get('description')?.toString() ?? null) : null,
        targetIsHost: event.target === hostElement,
      });
    };
    hostElement.addEventListener('input', recordEvent);
    hostElement.addEventListener('change', recordEvent);
  });

  await textarea.fill('complete text');
  await expect(host).toHaveJSProperty('value', 'complete text');
  await expect
    .poll(() =>
      host.evaluate(element => (element as HTMLElement & { eventLog: Array<{ type: string }> }).eventLog.length),
    )
    .toBe(1);
  expect(await host.evaluate(element => (element as HTMLElement & { eventLog: unknown[] }).eventLog)).toEqual([
    { type: 'input', value: 'complete text', formValue: 'complete text', targetIsHost: true },
  ]);

  await textarea.evaluate(element => (element as HTMLTextAreaElement).blur());
  await expect
    .poll(() =>
      host.evaluate(element => (element as HTMLElement & { eventLog: Array<{ type: string }> }).eventLog.length),
    )
    .toBe(2);
  expect(await host.evaluate(element => (element as HTMLElement & { eventLog: unknown[] }).eventLog)).toEqual([
    { type: 'input', value: 'complete text', formValue: 'complete text', targetIsHost: true },
    { type: 'change', value: 'complete text', formValue: 'complete text', targetIsHost: true },
  ]);
  await expect(form.locator('mdc-textarea')).toHaveJSProperty('value', 'complete text');
});
