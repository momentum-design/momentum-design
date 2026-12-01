import { css } from 'lit';

/**
 * Motion for side navigation dropdown panels (`div[data-trigger]`).
 * `mdc-navmenuitem` toggles the panel with an inline `display` value, so the panel fades
 * in through `@starting-style` and fades out by keeping `display` discrete during the transition.
 */
const styles = css`
  ::slotted(div[data-trigger]) {
    opacity: 1;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-in);
    transition: var(--mdc-motion-transition, none);
  }

  ::slotted(div[data-trigger][style*='display: none']) {
    opacity: 0;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-out);
    transition: var(--mdc-motion-transition, none);
  }

  @supports (transition-behavior: allow-discrete) {
    ::slotted(div[data-trigger]),
    ::slotted(div[data-trigger][style*='display: none']) {
      transition-behavior: allow-discrete;
    }
  }

  @starting-style {
    ::slotted(div[data-trigger]) {
      opacity: 0;
    }
  }
`;

export default styles;
