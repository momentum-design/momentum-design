import { css } from 'lit';

const styles = css`
  :host {
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-background-color),
      var(--mds-transition-border-color);
  }

  /* The hidden icon collapses to zero width and cancels the host gap so it takes no space. */
  :host::part(icon) {
    width: 0;
    margin-inline-start: calc(-1 * var(--mds-spacing-theme-gap-2xs));
    overflow: hidden;
    opacity: 0;
    visibility: hidden;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-out),
      var(--mds-transition-inline-exit);
    transition: var(--mdc-motion-transition, none);
  }

  :host([selected])::part(icon) {
    width: var(--mdc-icon-size);
    margin-inline-start: 0;
    opacity: 1;
    visibility: visible;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-in),
      var(--mds-transition-inline-entrance);
  }

  :host([selected]) {
    border: var(--mds-border-theme-emphasis) solid;
    --mdc-chip-background-color: var(--mds-color-theme-background-label-default-active);
  }

  :host([selected]:active) {
    --mdc-chip-background-color: var(--mds-color-theme-background-label-default-normal);
  }

  :host([selected]:focus) {
    --mdc-chip-background-color: var(--mds-color-theme-background-label-default-active);
  }

  :host([disabled]),
  :host([disabled]:hover),
  :host([disabled]:active) {
    --mdc-chip-border-color: var(--mds-color-theme-outline-primary-disabled);
    --mdc-chip-background-color: var(--mds-color-theme-background-primary-disabled);
    --mdc-chip-color: var(--mds-color-theme-text-primary-disabled);
    cursor: auto;
  }
`;

export default [styles];
