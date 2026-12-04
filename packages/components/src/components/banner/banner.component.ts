import type { CSSResult, TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { property } from 'lit/decorators.js';

import { Component } from '../../models';
import type { IconNames } from '../icon/icon.types';
import { TYPE, VALID_TEXT_TAGS } from '../text/text.constants';

import { DEFAULTS } from './banner.constants';
import styles from './banner.styles';
import type { BannerVariant } from './banner.types';
import { getIconNameForVariant } from './banner.utils';

/**
 * @tagname mdc-banner
 *
 * @dependency mdc-icon
 * @dependency mdc-text
 *
 * @slot content - Complete content override. When used, it replaces all default banner content including icon, label, secondary label, and actions.
 * @slot leading-icon - Custom icon content. Overrides the default variant-based icon.
 * @slot leading-text - Custom text content. Overrides the label and secondaryLabel properties.
 * @slot trailing-actions - Custom action buttons and controls. Use this for dismiss buttons, reset buttons, or any other actions.
 *
 * @csspart leading - The leading section containing the icon and text.
 * @csspart leading-icon - The icon displayed for variants or custom icon slot.
 * @csspart leading-text - The leading section containing label and secondary label text.
 * @csspart trailing - The trailing section containing action buttons and controls.
 * @csspart leading-label - The label text of the banner.
 * @csspart leading-secondary-label - The secondary label text of the banner.
 *
 * @cssproperty --mdc-banner-background-color - Background color of the banner.
 * @cssproperty --mdc-banner-border-color - Border color of the banner.
 * @cssproperty --mdc-banner-border-width - Border width of the banner.
 * @cssproperty --mdc-banner-icon-color - Color of the icon in the banner.
 * @cssproperty --mdc-banner-elevation - Elevation/shadow of the banner.
 * @cssproperty --mdc-banner-padding - Padding inside the banner.
 * @cssproperty --mdc-banner-gap - Gap between banner elements.
 */
class Banner extends Component {
  /**
   * The type of banner variant.
   * - Can be `custom`, `informational`, `warning`, `error`, or `success`.
   *
   * Note: When using the `custom` variant, provide your own icon via the `leading-icon` slot; otherwise, no icon will be shown.
   * @default 'custom'
   */
  @property({ type: String, reflect: true })
  variant: BannerVariant = DEFAULTS.VARIANT;

  /**
   * Banner label text
   */
  @property({ type: String, reflect: true })
  label?: string;

  /**
   * Banner secondary label text
   *
   * Note: Optional supporting text that appears below the label. Only rendered when label is also provided.
   */
  @property({ type: String, reflect: true, attribute: 'secondary-label' })
  secondaryLabel?: string;

  /**
   * Controls banner visibility. When set to `false`, the banner is hidden and its content can no longer be focused,
   * clicked or reached by assistive technology.
   * Inside an enabled `mdc-motionprovider`, the banner collapses, slides, and fades out.
   * A hidden banner keeps a zero-height box, so a `gap` from a flex or grid parent still applies around it.
   * Move focus out of the banner before hiding it.
   * @default true
   */
  @property({ type: Boolean, reflect: true })
  visible: boolean = true;

  /**
   * @internal
   * Renders the icon based on the provided icon name.
   *
   * @param iconName - The name of the icon to render
   * @returns Template result containing the icon element, or nothing if no icon name provided
   */
  private renderIcon(iconName: IconNames | null): TemplateResult | typeof nothing {
    if (!iconName) return nothing;
    return html`
      <mdc-icon name="${iconName}" size="${DEFAULTS.PREFIX_ICON_SIZE}" part="leading-icon" length-unit="rem"></mdc-icon>
    `;
  }

  /**
   * @internal
   * Generates a template for the label and secondary label text.
   * Returns nothing if no label is provided, ensuring secondary label is only shown when label exists.
   *
   * @returns Template result containing label and optional secondary label elements
   */
  private getTextLabel(): TemplateResult | typeof nothing {
    if (!this.label) return nothing;
    return html`
      <mdc-text
        part="leading-label"
        type="${this.secondaryLabel ? TYPE.BODY_MIDSIZE_BOLD : TYPE.BODY_MIDSIZE_MEDIUM}"
        tagname="${VALID_TEXT_TAGS.SPAN}"
        >${this.label}</mdc-text
      >
      ${this.secondaryLabel
        ? html`<mdc-text
            part="leading-secondary-label"
            type="${TYPE.BODY_MIDSIZE_REGULAR}"
            tagname="${VALID_TEXT_TAGS.SPAN}"
            >${this.secondaryLabel}</mdc-text
          >`
        : nothing}
    `;
  }

  public override render() {
    return html`
      <div class="banner-clip" ?inert="${!this.visible}">
        <div class="banner-content">
          <slot name="content">
            <div part="leading">
              <slot name="leading-icon">
                ${this.variant !== DEFAULTS.VARIANT ? this.renderIcon(getIconNameForVariant(this.variant)) : nothing}
              </slot>
              <slot name="leading-text">
                <div part="leading-text">${this.getTextLabel()}</div>
              </slot>
            </div>
            <div part="trailing">
              <slot name="trailing-actions"></slot>
            </div>
          </slot>
        </div>
      </div>
    `;
  }

  public static override styles: Array<CSSResult> = [...Component.styles, ...styles];
}

export default Banner;
