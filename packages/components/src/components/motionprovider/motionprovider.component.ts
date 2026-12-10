import { CSSResult, html } from 'lit';
import { property } from 'lit/decorators.js';

import { Component } from '../../models';

import { DEFAULTS, MOTION_SCOPE_CLASSES, VALID_MOTION_VALUES } from './motionprovider.constants';
import styles from './motionprovider.styles';
import type { MotionMode } from './motionprovider.types';

/**
 * @tagname mdc-motionprovider
 *
 * @slot - Child content whose motion is controlled by this provider.
 */
class MotionProvider extends Component {
  /** @internal */
  private privateMotion: MotionMode = DEFAULTS.MOTION;

  /**
   * Controls motion for the subtree. Components read the resulting signal
   * (`--mdc-motion-enabled`, `--mdc-motion-scale`, and `--mdc-motion-reduced-transition`)
   * and decide how to apply their motion tokens.
   *
   * - `off` — motion is disabled
   * - `full` — motion is enabled regardless of the operating system preference
   * - `system` — follow the operating system `prefers-reduced-motion` preference
   *
   * Invalid values fall back to `off`.
   *
   * @default 'off'
   */
  @property({ type: String, reflect: true })
  set motion(value: MotionMode) {
    this.privateMotion = VALID_MOTION_VALUES.includes(value) ? value : DEFAULTS.MOTION;
  }

  get motion(): MotionMode {
    return this.privateMotion;
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    // The token stylesheets are class based, so the scope classes have to live on the host itself.
    this.classList.add(...MOTION_SCOPE_CLASSES);
  }

  public override render() {
    return html`<slot></slot>`;
  }

  public static override styles: Array<CSSResult> = [...Component.styles, ...styles];
}

export default MotionProvider;
