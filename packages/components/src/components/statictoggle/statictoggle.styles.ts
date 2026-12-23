import { css } from 'lit';

const styles = [
  css`
    :host {
      --mdc-statictoggle-width: 3rem;
      --mdc-statictoggle-height: 1.5rem;
      --mdc-statictoggle-border-radius: 0.75rem;
      --mdc-statictoggle-border-color: var(--mds-color-theme-outline-input-normal);
      --mdc-statictoggle-background-color: var(--mds-color-theme-control-inactive-normal);
      --mdc-statictoggle-icon-color: var(--mds-color-theme-common-inverted-text-primary-normal);
      --mdc-statictoggle-icon-background-color: var(--mds-color-theme-common-text-primary-normal);
      --mdc-statictoggle-thumb-size: 1.25rem;

      border-radius: var(--mdc-statictoggle-border-radius);
      position: relative;
    }

    :host::part(slider) {
      width: var(--mdc-statictoggle-width);
      height: var(--mdc-statictoggle-height);
      background-color: var(--mdc-statictoggle-background-color);
      border: 1px solid var(--mdc-statictoggle-border-color);
      border-radius: var(--mdc-statictoggle-border-radius);
      display: flex;
      align-items: center;
      justify-content: flex-start;
      --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-background-color),
        var(--mds-transition-border-color);
      transition: var(--mdc-motion-reduced-transition, var(--mdc-motion-transition, background-color 0.3s ease));
      outline: none;
      padding: calc(0.125rem - 1px);
    }

    :host::part(toggle-icon) {
      display: grid;
      flex: none;
      width: var(--mdc-statictoggle-thumb-size);
      height: var(--mdc-statictoggle-thumb-size);
      padding: 0.25rem;
      --mdc-icon-fill-color: var(--mdc-statictoggle-icon-color);
      background-color: var(--mdc-statictoggle-icon-background-color);
      border-radius: 50%;
      margin-inline-start: 0;
      --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-background-color),
        var(--mds-transition-toggle-thumb);
      transition: var(--mdc-motion-transition, none);
    }

    :host::part(toggle-icon-unchecked),
    :host::part(toggle-icon-checked) {
      grid-area: 1 / 1;
      width: 100%;
      height: 100%;
    }

    :host::part(toggle-icon-unchecked),
    :host([checked])::part(toggle-icon-checked) {
      opacity: 1;
      --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-in);
      transition: var(--mdc-motion-transition, none);
    }

    :host::part(toggle-icon-checked),
    :host([checked])::part(toggle-icon-unchecked) {
      opacity: 0;
      --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-fade-out);
      transition: var(--mdc-motion-transition, none);
    }

    :host([size='compact'])::part(slider) {
      --mdc-statictoggle-width: 2rem;
      --mdc-statictoggle-height: 1rem;
      --mdc-statictoggle-border-radius: 0.5rem;
    }

    :host([size='compact']) {
      --mdc-statictoggle-thumb-size: 0.75rem;
    }

    :host([size='compact'])::part(toggle-icon) {
      padding: 0.125rem;
    }

    :host([checked]) {
      --mdc-statictoggle-border-color: transparent;
      --mdc-statictoggle-background-color: var(--mds-color-theme-control-active-normal);
    }
    :host([checked])::part(toggle-icon) {
      margin-inline-start: calc(var(--mdc-statictoggle-width) - 0.25rem - var(--mdc-statictoggle-thumb-size));
    }

    :host([readonly]) {
      --mdc-statictoggle-icon-background-color: var(--mds-color-theme-common-text-primary-normal);
      --mdc-statictoggle-border-color: var(--mds-color-theme-outline-primary-disabled);
      --mdc-statictoggle-background-color: var(--mds-color-theme-control-inactive-disabled);
    }

    :host([disabled]),
    :host([soft-disabled]) {
      --mdc-statictoggle-icon-color: var(--mds-color-theme-common-inverted-text-primary-disabled);
      --mdc-statictoggle-icon-background-color: var(--mds-color-theme-common-text-primary-disabled);
      --mdc-statictoggle-border-color: var(--mds-color-theme-outline-primary-disabled);
      --mdc-statictoggle-background-color: var(--mds-color-theme-control-inactive-disabled);
      cursor: default;
    }

    :host([checked][disabled]),
    :host([checked][soft-disabled]) {
      --mdc-statictoggle-icon-color: var(--mds-color-theme-common-inverted-text-primary-disabled);
      --mdc-statictoggle-icon-background-color: var(--mds-color-theme-common-text-primary-disabled);
      --mdc-statictoggle-border-color: transparent;
      --mdc-statictoggle-background-color: var(--mds-color-theme-control-active-disabled);
    }

    /* High Contrast Mode */
    @media (forced-colors: active) {
      :host::part(toggle-icon) {
        --mdc-statictoggle-icon-color: CanvasText;
        border: 1px solid var(--mdc-statictoggle-border-color);
      }

      :host([checked]) {
        --mdc-statictoggle-icon-color: SelectedItemText;
        --mdc-statictoggle-border-color: SelectedItem;
        --mdc-statictoggle-background-color: SelectedItem;
      }

      :host([disabled])::part(toggle-icon),
      :host([soft-disabled])::part(toggle-icon) {
        --mdc-statictoggle-icon-color: GrayText;
        border: 1px solid GrayText;
      }
    }
  `,
];

export default styles;
