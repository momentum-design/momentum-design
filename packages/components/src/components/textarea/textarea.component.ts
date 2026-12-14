import { CSSResult, html, nothing, PropertyValueMap } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { property, query } from 'lit/decorators.js';

import FormfieldWrapper from '../formfieldwrapper';
import { DEFAULTS as FORMFIELD_DEFAULTS, VALIDATION } from '../formfieldwrapper/formfieldwrapper.constants';
import { AUTO_CAPITALIZE } from '../input/input.constants';
import type { AutoCapitalizeType } from '../input/input.types';
import { DataAriaLabelMixin } from '../../utils/mixins/DataAriaLabelMixin';
import { FormInternalsMixin } from '../../utils/mixins/FormInternalsMixin';
import { AutoFocusOnMountMixin } from '../../utils/mixins/AutoFocusOnMountMixin';
import { ACTIONS, KeyToActionMixin } from '../../utils/mixins/KeyToActionMixin';
import { KeyDownHandledMixin } from '../../utils/mixins/KeyDownHandledMixin';
import { CharacterLimitMixin } from '../../utils/mixins/CharacterLimitMixin';

import { AUTO_COMPLETE, WRAP, DEFAULTS } from './textarea.constants';
import type { WrapType, AutoCompleteType } from './textarea.types';
import styles from './textarea.styles';

/**
 * @tagname mdc-textarea
 *
 * @event input - (React: onInput) Dispatched for each edit after the component and form values are updated.
 * @event change - (React: onChange) Re-dispatched when the native textarea commits a value change, usually on blur. In the React wrapper, this differs from React's native textarea onChange, which fires for each edit.
 * @event focus - (React: onFocus) This event is dispatched when the textarea receives focus.
 * @event blur - (React: onBlur) This event is dispatched when the textarea loses focus.
 * @event limitexceeded - (React: onLimitExceeded) This event is dispatched once when the character limit
 * exceeds or restored.
 *
 * @dependency mdc-button
 * @dependency mdc-icon
 * @dependency mdc-text
 * @dependency mdc-toggletip
 *
 * @slot label - Slot for the label element. If not provided, the `label` property will be used to render the label.
 * @slot toggletip - Slot for the toggletip info icon button. If not provided, the `toggletip-text` property will be used to render the info icon button and toggletip.
 * @slot help-icon - Slot for the helper/validation icon. If not provided, the icon will be rendered based on the `helpTextType` property.
 * @slot help-text - Slot for the helper/validation text. If not provided, the `helpText` property will be used to render the helper/validation text.
 *
 * @csspart label - The label element.
 * @csspart label-text - The container for the label and required indicator elements.
 * @csspart required-indicator - The required indicator element that is displayed next to the label when the `required` property is set to true.
 * @csspart info-icon-btn - The info icon button element that is displayed next to the label when the `toggletip-text` property is set.
 * @csspart label-toggletip - The toggletip element that is displayed when the info icon button is clicked.
 * @csspart textarea - The textarea element.
 * @csspart textarea-container - The container element that wraps the textarea and resize button.
 * @csspart textarea-footer - The footer element that contains the character counter.
 * @csspart character-counter - The character counter element.
 * @csspart resize-button - The resize button element (shown when `resizable` is true).
 * @csspart help-text - The helper/validation text element.
 * @csspart helper-icon - The helper/validation icon element that is displayed next to the helper/validation text.
 * @csspart help-text-container - The container for the helper/validation icon and text elements.
 *
 * @cssproperty --mdc-label-font-size - Font size for the label text.
 * @cssproperty --mdc-label-font-weight - Font weight for the label text.
 * @cssproperty --mdc-label-line-height - Line height for the label text.
 * @cssproperty --mdc-label-color - Color for the label text.
 * @cssproperty --mdc-help-text-font-size - Font size for the help text.
 * @cssproperty --mdc-help-text-font-weight - Font weight for the help text.
 * @cssproperty --mdc-help-text-line-height - Line height for the help text.
 * @cssproperty --mdc-help-text-color - Color for the help text.
 * @cssproperty --mdc-required-indicator-color - Color for the required indicator text.
 * @cssproperty --mdc-textarea-text-color - Text color for the textarea field
 * @cssproperty --mdc-textarea-background-color - Background color for the textarea field
 * @cssproperty --mdc-textarea-border-color - Border color for the textarea field
 * @cssproperty --mdc-textarea-text-secondary-normal - Text color for the character counter
 * @cssproperty --mdc-textarea-text-font-size - Font size for the textarea field
 * @cssproperty --mdc-textarea-text-line-height - Line height for the textarea field
 * @cssproperty --mdc-textarea-container-background-color - Background color for the textarea container
 */

class Textarea extends CharacterLimitMixin(
  KeyDownHandledMixin(
    KeyToActionMixin(AutoFocusOnMountMixin(FormInternalsMixin(DataAriaLabelMixin(FormfieldWrapper)))),
  ),
) {
  /**
   * The placeholder text that is displayed when the textarea field is empty.
   */
  @property({ type: String }) placeholder?: string;

  /**
   * The rows attribute specifies the visible number of lines in a text area.
   * @default 5
   */
  @property({ type: Number, reflect: true }) rows?: number = DEFAULTS.ROWS;

  /**
   * The cols attribute specifies the visible number of lines in a text area.
   * @default undefined
   */
  @property({ type: Number }) cols?: number;

  /**
   * The wrap attribute specifies how the text in a text area is to be wrapped when submitted in a form.
   * @default 'soft'
   */
  @property({ type: String }) wrap: WrapType = WRAP.SOFT;

  /**
   * The autocapitalize attribute of the textarea field.
   * @default 'off'
   */
  @property({ type: String }) override autocapitalize: AutoCapitalizeType = AUTO_CAPITALIZE.OFF;

  /**
   * The autocomplete attribute of the textarea field.
   * @default 'off'
   */
  @property({ type: String }) autocomplete: AutoCompleteType = AUTO_COMPLETE.OFF;

  /**
   * Specifies the name of the directionality of text for submission purposes (e.g., "rtl" for right-to-left).
   */
  @property({ type: String }) dirname?: string;

  /**
   * The maximum number of characters that the textarea field can accept.
   */
  @property({ type: Number }) maxlength?: number;

  /**
   * The minimum number of characters that the textarea field can accept.
   */
  @property({ type: Number }) minlength?: number;

  /**
   * Controls whether the textarea is resizable via the resize button.
   * When set to false, the resize button will be hidden.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) resizable: boolean = false;

  /**
   * Provides an accessible label for the resize button.
   * This value is used to set the `aria-label` attribute for the button.
   * @default ''
   */
  @property({ type: String, attribute: 'resize-button-aria-label' }) resizeButtonAriaLabel?: string;

  /**
   * @internal
   * The textarea element
   */
  @query('textarea') override inputElement!: HTMLTextAreaElement;

  /** @internal */
  private resizeStartY: number = 0;

  /** @internal */
  private resizeStartRows: number = 0;

  protected get textarea(): HTMLTextAreaElement {
    return this.inputElement;
  }

  override connectedCallback(): void {
    super.connectedCallback();

    // Set the default value to the textarea field if the value is set through the text content directly
    this.value = this.textContent?.trim() || this.value;

    this.updateComplete
      .then(() => {
        if (this.textarea) {
          this.textarea.checkValidity();
          this.setTextareaValidity();
          this.internals.setFormValue(this.textarea.value);
        }
      })
      .catch(error => {
        if (this.onerror) {
          this.onerror(error);
        }
      });
  }

  protected override firstUpdated(_changedProperties: PropertyValueMap<any> | Map<PropertyKey, unknown>): void {
    // set the element to auto focus if autoFocusOnMount is set to true
    // before running the super method, so that the AutoFocusOnMountMixin can use it
    // to focus the correct element
    if (this.inputElement && this.autoFocusOnMount) {
      this.elementToAutoFocus = this.inputElement;
    }
    super.firstUpdated(_changedProperties);
  }

  private setTextareaValidity() {
    if (this.required && this.validationMessage && this.value === '') {
      this.textarea.setCustomValidity(this.validationMessage);
    } else if (
      this.maxCharacterLimit &&
      this.value.length > this.maxCharacterLimit &&
      this.helpTextType === VALIDATION.ERROR &&
      this.helpText
    ) {
      // Set custom validity if the character limit is exceeded to stop form submission
      // helptext and helptexttype will be set by the consumers.
      this.textarea.setCustomValidity(this.helpText);
    } else {
      this.textarea.setCustomValidity('');
    }
    this.setValidity();
  }

  /** @internal */
  formResetCallback(): void {
    this.value = '';
    this.requestUpdate();
  }

  /** @internal */
  formStateRestoreCallback(state: string): void {
    this.value = state;
  }

  /**
   * Handles the value change of the textarea field.
   * Sets the form value and updates the validity of the textarea field.
   * @returns void
   */
  handleValueChange() {
    this.updateComplete
      .then(() => {
        this.setTextareaValidity();
      })
      .catch(error => {
        if (this.onerror) {
          this.onerror(error);
        }
      });
  }

  protected override updated(changedProperties: PropertyValueMap<any> | Map<PropertyKey, unknown>): void {
    super.updated(changedProperties);
    if (changedProperties.has('value')) {
      this.handleValueChange();
      this.handleCharacterOverflowStateChange();
    }
    // When helpText gets changed, we need to re-announce the max length warning
    if (changedProperties.has('helpText')) {
      this.announceCharacterLimitWarning();
    }
  }

  /**
   * Updates the value of the textarea field.
   * Sets the form value.
   * @returns void
   */
  private updateValue(event: Event) {
    if (this.preventSoftDisabledChange(event, this.value)) return;
    this.value = this.textarea.value;
    this.internals.setFormValue(this.textarea.value);
    this.announceCharacterLimitWarning();
  }

  /**
   * Handles the change event of the textarea field.
   * Updates the value and sets the validity of the textarea field.
   *
   * The 'change' event does not bubble up through the shadow DOM as it was not composed.
   * Therefore, we need to re-dispatch the same event to ensure it is propagated correctly.
   * Read more: https://developer.mozilla.org/en-US/docs/Web/API/Event/composed
   *
   * @param event - Event which contains information about the value change.
   */
  private onChange(event: Event) {
    if (this.preventSoftDisabledChange(event, this.value)) return;
    this.updateValue(event);
    const EventConstructor = event.constructor as typeof Event;
    this.dispatchEvent(new EventConstructor(event.type, event));
  }

  protected renderTextareaFooter() {
    if (!this.helpText && !this.maxCharacterLimit) {
      return nothing;
    }
    return html` <div part="textarea-footer">${this.renderHelperText()} ${this.renderCharacterCounter()}</div> `;
  }

  /**
   * Handles the resize button keydown event for keyboard-based resizing.
   * @param event - The keyboard event.
   */
  private handleResizeKeyDown(event: KeyboardEvent) {
    if (this.disabled || this.softDisabled || this.readonly) {
      return;
    }
    const currentRows = this.rows || DEFAULTS.ROWS;
    let newRows: number | undefined;

    const action = this.getActionForKeyEvent(event);

    if (action === ACTIONS.UP) {
      newRows = Math.max(1, currentRows - 1);
      if (newRows !== currentRows) {
        this.keyDownEventHandled();
      }
    } else if (action === ACTIONS.DOWN) {
      newRows = currentRows + 1;
      this.keyDownEventHandled();
    }

    if (newRows !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      this.rows = newRows;
    }
  }

  /**
   * Handles the start of pointer-based resizing.
   * @param event - The pointer event.
   */
  private handlePointerDown = (event: PointerEvent) => {
    if (this.disabled || this.softDisabled || this.readonly) {
      return;
    }
    const resizeButton = event.currentTarget as HTMLElement;
    if (!resizeButton) return;

    event.preventDefault();

    this.resizeStartY = event.clientY;
    this.resizeStartRows = this.rows || DEFAULTS.ROWS;

    resizeButton.setPointerCapture(event.pointerId);
    resizeButton.addEventListener('pointermove', this.handlePointerMove);
    resizeButton.addEventListener('pointerup', this.handlePointerUp);
    resizeButton.addEventListener('lostpointercapture', this.handlePointerUp);
  };

  /**
   * Handles pointer movement during resizing.
   * @param event - The pointer event.
   */
  private handlePointerMove = (event: PointerEvent) => {
    if (this.disabled || this.softDisabled || this.readonly) return;
    if (!this.textarea) return;

    const deltaY = event.clientY - this.resizeStartY;
    const lineHeight = parseFloat(window.getComputedStyle(this.textarea).lineHeight);
    const rowsChange = Math.round(deltaY / lineHeight);

    this.rows = Math.max(1, this.resizeStartRows + rowsChange);
  };

  /**
   * Handles the end of pointer-based resizing.
   * @param event - The pointer event.
   */
  private handlePointerUp = (event: PointerEvent) => {
    const resizeButton = event.currentTarget as HTMLElement;
    if (!resizeButton) return;

    if (event.type === 'pointerup' && resizeButton.hasPointerCapture(event.pointerId)) {
      resizeButton.releasePointerCapture(event.pointerId);
    }

    resizeButton.removeEventListener('pointermove', this.handlePointerMove);
    resizeButton.removeEventListener('pointerup', this.handlePointerUp);
    resizeButton.removeEventListener('lostpointercapture', this.handlePointerUp);
  };

  public override render() {
    return html`
      ${this.renderLabel()}
      <div class="mdc-focus-ring" part="textarea-container">
        <textarea
          aria-label="${this.dataAriaLabel ?? ''}"
          part="textarea"
          id="${this.inputId}"
          name="${this.name}"
          .value="${this.value}"
          ?disabled="${this.disabled}"
          ?readonly="${this.readonly}"
          aria-disabled="${this.disabled || this.softDisabled}"
          ?required="${this.required}"
          placeholder=${ifDefined(this.placeholder)}
          rows=${ifDefined(this.rows)}
          cols=${ifDefined(this.cols)}
          wrap=${ifDefined(this.wrap)}
          autocapitalize=${this.autocapitalize}
          autocomplete=${this.autocomplete}
          minlength=${ifDefined(this.minlength)}
          maxlength=${ifDefined(this.maxlength)}
          dirname=${ifDefined(this.dirname)}
          @beforeinput=${this.preventSoftDisabledInput}
          @input=${this.updateValue}
          @change=${this.onChange}
          aria-describedby="${ifDefined(this.helpText ? FORMFIELD_DEFAULTS.HELPER_TEXT_ID : '')}"
          aria-invalid="${this.helpTextType === 'error' ? 'true' : 'false'}"
        ></textarea>
        <mdc-screenreaderannouncer
          identity="${this.inputId}"
          announcement="${ifDefined(this.characterLimitAriaLiveAnnouncer)}"
          data-aria-live="polite"
          delay="500"
        ></mdc-screenreaderannouncer>
        ${this.resizable
          ? html`
              <mdc-button
                part="resize-button"
                class="own-focus-ring"
                variant="tertiary"
                size="24"
                prefix-icon="resize-corner-regular"
                aria-label=${this.resizeButtonAriaLabel ?? ''}
                ?disabled="${this.disabled || this.softDisabled || this.readonly}"
                ?soft-disabled="${this.softDisabled}"
                @keydown=${this.handleResizeKeyDown}
                @pointerdown=${this.handlePointerDown}
              ></mdc-button>
            `
          : nothing}
      </div>
      ${this.renderTextareaFooter()}
    `;
  }

  public static override styles: Array<CSSResult> = [...FormfieldWrapper.styles, ...styles];

  static override shadowRootOptions = { ...FormfieldWrapper.shadowRootOptions, delegatesFocus: true };
}

export default Textarea;
