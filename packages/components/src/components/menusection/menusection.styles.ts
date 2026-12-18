import { css } from 'lit';

import dropdownStyles from '../sidenavigation/sidenavigation.dropdown.styles';

const styles = css`
  :host {
    --mdc-menusection-divider-margin-block: 0.25rem;
    --mdc-menusection-gap: 0rem;
    --mdc-menusection-divider-width: 100%;
    --mdc-menusection-header-padding: 0.5rem 1.75rem;

    display: flex;
    flex-direction: column;
    height: 100%;
    gap: var(--mdc-menusection-gap);
  }

  :host::part(divider) {
    width: var(--mdc-menusection-divider-width);
    margin-block: var(--mdc-menusection-divider-margin-block);
  }

  :host::part(align-header) {
    --mdc-listheader-padding: var(--mdc-menusection-header-padding);
    white-space: nowrap;
  }

  :host::part(header-container) {
    display: grid;
    grid-template-rows: 1fr;
    flex-shrink: 0;
    /* Keep the header's flex gap inside the collapsing track. */
    margin-block-end: calc(-1 * var(--mdc-menusection-gap));
    opacity: 1;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-expand), var(--mds-transition-fade-in);
    transition: var(--mdc-motion-transition, none);
  }

  :host([hide-header-text])::part(header-container) {
    grid-template-rows: 0fr;
    opacity: 0;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-collapse), var(--mds-transition-fade-out);
    transition: var(--mdc-motion-transition, none);
  }

  :host::part(header-content) {
    min-height: 0;
    overflow: hidden;
  }

  :host::part(header) {
    margin-block-end: var(--mdc-menusection-gap);
  }
`;

export default [styles, dropdownStyles];
