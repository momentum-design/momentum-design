import { CSSResult, html, PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import Chip from '../chip/chip.component';
import type { IconNames } from '../icon/icon.types';

import styles from './filterchip.styles';
import { DEFAULTS } from './filterchip.constants';

/**
 * @tagname mdc-filterchip
 *
 * @dependency mdc-icon
 * @dependency mdc-text
 *
 * @csspart label - The label part of the chip.
 *
 * @cssproperty --mdc-chip-color - The color of the chip.
 * @cssproperty --mdc-chip-border-color - The border color of the chip.
 * @cssproperty --mdc-chip-background-color - The background color of the chip.
 *
 * @event click - (React: onClick) This event is dispatched when the chip is clicked.
 * @event keydown - (React: onKeyDown) This event is dispatched when a key is pressed down on the chip.
 * @event keyup - (React: onKeyUp) This event is dispatched when a key is released on the chip.
 * @event focus - (React: onFocus) This event is dispatched when the chip receives focus.
 */
class FilterChip extends Chip {
  /**
   * The selected state of the filterchip.
   *
   * @default false
   */
  @property({ type: Boolean, reflect: true }) selected = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.color = DEFAULTS.COLOR;
  }

  /**
   * Sets the selected state of the filterchip along with the icon.
   * aria-pressed attribute is also set to true or false.
   * @param selected - The selected state of the filterchip.
   */
  private setSelected(selected: boolean) {
    if (selected) {
      this.iconName = DEFAULTS.ICON_NAME;
      this.setAttribute('aria-pressed', 'true');
    } else {
      this.iconName = undefined as unknown as IconNames;
      this.setAttribute('aria-pressed', 'false');
    }
  }

  protected override executeAction(): void {
    this.selected = !this.selected;
  }

  public override update(changedProperties: PropertyValues) {
    super.update(changedProperties);
    if (changedProperties.has('selected')) {
      this.setSelected(this.selected);
    }
  }

  /**
   * The check icon stays rendered so CSS can fade it in and out when `selected` changes.
   * @internal
   */
  protected override renderIcon() {
    return html`<mdc-icon part="icon" name="${DEFAULTS.ICON_NAME}" length-unit="rem" size="1"></mdc-icon>`;
  }

  public static override styles: Array<CSSResult> = [...Chip.styles, ...styles];
}

export default FilterChip;
