import { css } from 'lit';

const styles = css`
  :host {
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-background-color),
      var(--mds-transition-border-color);
    transition: var(--mdc-motion-transition, none);
  }

  :host::part(icon) {
    display: none;
    opacity: 0;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-out);
    transition: var(--mdc-motion-transition, none);
  }

  :host([selected])::part(icon) {
    display: flex;
    opacity: 1;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-in);
    transition: var(--mdc-motion-transition, none);
  }

  @supports (transition-behavior: allow-discrete) {
    :host::part(icon),
    :host([selected])::part(icon) {
      transition-behavior: allow-discrete;
    }
  }

  @starting-style {
    :host([selected])::part(icon) {
      opacity: 0;
    }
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
