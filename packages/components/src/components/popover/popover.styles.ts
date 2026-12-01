import { css } from 'lit';

const styles = css`
  :host {
    --mdc-popover-arrow-border-radius: 0.1875rem;
    --mdc-popover-arrow-border: 0.0625rem solid var(--mds-color-theme-outline-secondary-normal);

    --mdc-popover-primary-background-color: var(--mds-color-theme-background-solid-primary-normal);
    --mdc-popover-border-color: var(--mds-color-theme-outline-secondary-normal);
    --mdc-popover-inverted-background-color: var(--mds-color-theme-inverted-background-normal);
    --mdc-popover-inverted-border-color: var(--mds-color-theme-inverted-outline-primary-normal);
    --mdc-popover-inverted-text-color: var(--mds-color-theme-inverted-text-primary-normal);
    --mdc-popover-elevation-3: var(--mds-elevation-3);
    --mdc-popover-width: unset;
    --mdc-popover-max-width: max-content;
    --mdc-popover-max-height: auto;
    --mdc-popover-backdrop-color: var(--mds-color-theme-common-overlays-secondary-normal);
    --mdc-backdrop-mixin-background-color: var(--mdc-popover-backdrop-color);
    /* set inline by positionPopover; 'initial' stops nested popovers from inheriting it */
    --mdc-popover-internal-trigger-width: initial;
    --mdc-popover-slide-offset: 1rem;

    display: none;
    opacity: 0;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-out);
    transition: var(--mdc-motion-transition, none);
    position: absolute;
    top: 0;
    left: 0;

    box-sizing: content-box;
    background-color: var(--mdc-popover-primary-background-color);
    border-radius: 0.5rem;
    border: 0.0625rem solid var(--mdc-popover-border-color);
    filter: var(--mdc-popover-elevation-3);
    max-width: var(--mdc-popover-max-width);
    width: var(--mdc-popover-internal-trigger-width, var(--mdc-popover-width, var(--mdc-popover-max-width)));
  }

  :host([strategy='absolute']) {
    position: absolute;
  }

  :host([strategy='fixed']) {
    position: fixed;
  }

  :host([placement^='bottom']) {
    --mdc-popover-slide-from: translateY(calc(-1 * var(--mdc-popover-slide-offset)));
  }

  :host([placement^='top']) {
    --mdc-popover-slide-from: translateY(var(--mdc-popover-slide-offset));
  }

  :host([placement^='left']) {
    --mdc-popover-slide-from: translateX(var(--mdc-popover-slide-offset));
  }

  :host([placement^='right']) {
    --mdc-popover-slide-from: translateX(calc(-1 * var(--mdc-popover-slide-offset)));
  }

  :host([placement^='left']:dir(rtl)) {
    --mdc-popover-slide-from: translateX(calc(-1 * var(--mdc-popover-slide-offset)));
  }

  :host([placement^='right']:dir(rtl)) {
    --mdc-popover-slide-from: translateX(var(--mdc-popover-slide-offset));
  }

  :host([disable-flip]) {
    transform: var(--mdc-popover-slide-from);
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-slide-exit), var(--mds-transition-fade-out);
    transition: var(--mdc-motion-transition, none);
  }

  :host([visible]) {
    display: block;
    opacity: 1;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-in);
    transition: var(--mdc-motion-transition, none);
  }

  :host([visible][disable-flip]) {
    transform: none;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-slide-entrance),
      var(--mds-transition-fade-in);
    transition: var(--mdc-motion-transition, none);
  }

  @supports (transition-behavior: allow-discrete) {
    :host,
    :host([disable-flip]),
    :host([visible]),
    :host([visible][disable-flip]) {
      transition-behavior: allow-discrete;
    }
  }

  @starting-style {
    :host([visible]) {
      opacity: 0;
    }

    :host([visible][disable-flip]) {
      transform: var(--mdc-popover-slide-from);
    }
  }

  :host([color='contrast']) {
    background-color: var(--mdc-popover-inverted-background-color);
    border-color: var(--mdc-popover-inverted-border-color);
    color: var(--mdc-popover-inverted-text-color);
  }

  :host([color='contrast']) .popover-arrow {
    background-color: var(--mdc-popover-inverted-background-color);
    border-color: var(--mdc-popover-inverted-border-color);
  }

  :host([color='contrast'])::part(popover-close) {
    color: var(--mdc-popover-inverted-text-color);
  }

  :host::part(popover-content) {
    position: relative;
    cursor: default;
    padding: 0.75rem;
    /* No z-index: a stacking context on this scroller clips nested fixed overlays in Safari. */
    max-height: var(--mdc-popover-max-height);
  }

  :host::part(popover-hover-bridge) {
    position: absolute;
    transform: translateX(-50%);
    background: transparent;
    pointer-events: auto;
  }

  :host::part(popover-close) {
    box-sizing: border-box;
    position: absolute;
    right: 0.75rem;
    top: 0.75rem;
    cursor: pointer;
    z-index: 9999;
  }

  :host(:dir(rtl))::part(popover-close) {
    right: auto;
    left: 0.75rem;
  }

  .popover-arrow {
    position: absolute;
    width: 1rem;
    height: 1rem;
    background-color: var(--mdc-popover-primary-background-color);
    transform: rotate(45deg);
    pointer-events: none;
    border: var(--mdc-popover-arrow-border);
  }

  .popover-arrow[data-side='top'] {
    border-top: none;
    border-left: none;
    border-bottom-right-radius: var(--mdc-popover-arrow-border-radius);
    border-top-left-radius: 100%;
  }

  .popover-arrow[data-side='bottom'] {
    border-bottom: none;
    border-right: none;
    border-top-left-radius: var(--mdc-popover-arrow-border-radius);
    border-bottom-right-radius: 100%;
  }

  .popover-arrow[data-side='right'] {
    border-top: none;
    border-right: none;
    border-bottom-left-radius: var(--mdc-popover-arrow-border-radius);
    border-top-right-radius: 100%;
  }

  .popover-arrow[data-side='left'] {
    border-bottom: none;
    border-left: none;
    border-top-right-radius: var(--mdc-popover-arrow-border-radius);
    border-bottom-left-radius: 100%;
  }
`;

export default [styles];
