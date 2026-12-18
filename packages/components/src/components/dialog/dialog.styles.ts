import { css } from 'lit';

const styles = css`
  :host {
    --mdc-dialog-slide-offset: 1rem;
    --mdc-dialog-transform-x: 50%;
    --mdc-dialog-transform-y: 50%;
    --mdc-dialog-transform-centered: translateX(var(--mdc-dialog-transform-x)) translateY(var(--mdc-dialog-transform-y));
    --mdc-dialog-transform-slide-up: translateX(var(--mdc-dialog-transform-x))
      translateY(calc(var(--mdc-dialog-transform-y) - var(--mdc-dialog-slide-offset)));

    --mdc-dialog-primary-background-color: var(--mds-color-theme-background-solid-primary-normal);
    --mdc-dialog-border-color: var(--mds-color-theme-outline-secondary-normal);
    --mdc-dialog-header-text-color: var(--mds-color-theme-text-primary-normal);
    --mdc-dialog-description-text-color: var(--mds-color-theme-text-secondary-normal);
    --mdc-dialog-elevation-3: var(--mds-elevation-3);
    --mdc-dialog-width: 27rem; /* Default to small */
    --mdc-dialog-height: auto;
    --mdc-dialog-padding: 1.5rem;
    --mdc-dialog-backdrop-color: var(--mds-color-theme-common-overlays-secondary-normal);
    --mdc-backdrop-mixin-background-color: var(--mdc-dialog-backdrop-color);

    background-color: var(--mdc-dialog-primary-background-color);
    border: 0.0625rem solid var(--mdc-dialog-border-color);
    border-radius: 0.5rem;
    filter: var(--mdc-dialog-elevation-3);
    padding: var(--mdc-dialog-padding);
    flex-direction: column;
    justify-content: center;
    align-items: center;
    position: absolute;
    right: 50%;
    bottom: 50%;
    display: flex;
    opacity: 0;
    visibility: hidden;
    transform: var(--mdc-dialog-transform-slide-up);
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-slide-exit), var(--mds-transition-fade-out);
    transition: var(--mdc-motion-transition, none);
  }

  /* While the dialog animates out, clicks reach the content behind it, as with display: none. */
  :host(:not([visible])) {
    pointer-events: none;
  }

  @supports (transform: translateX(round(to-zero, 1px, 1px))) {
    :host {
      --mdc-dialog-transform-x: round(to-zero, 50%, 1px);
      --mdc-dialog-transform-y: round(to-zero, 50%, 1px);
    }
  }

  /* The wrapper only carries inert, so its children stay flex items of the host. */
  .dialog-content {
    display: contents;
  }

  .dialog-content > [part='body']:first-of-type {
    padding-top: 0;
  }

  .dialog-content > [part='dialog-close-btn'] {
    margin-top: 0;
  }

  .dialog-content > slot[name='footer'] {
    margin-top: 0;
  }

  slot[name='footer-link']::slotted(*),
  slot[name='footer-button-primary']::slotted(*),
  slot[name='footer-button-secondary']::slotted(*),
  slot[name='footer']::slotted(*) {
    margin-top: 1rem;
  }

  :host([variant='promotional']) {
    --mdc-dialog-border-color: var(--mds-color-theme-outline-promotion-normal);
  }

  :host([visible]) {
    opacity: 1;
    visibility: visible;
    transform: var(--mdc-dialog-transform-centered);
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-slide-entrance),
      var(--mds-transition-fade-in);
    transition: var(--mdc-motion-transition, none);
  }

  @starting-style {
    :host([visible]) {
      opacity: 0;
      transform: var(--mdc-dialog-transform-slide-up);
    }
  }

  :host([size='medium']) {
    --mdc-dialog-width: 41rem;
  }

  :host([size='large']) {
    --mdc-dialog-width: 62rem;
  }

  :host([size='xlarge']) {
    --mdc-dialog-width: 90%;
  }

  @media (max-width: 62rem) {
    :host([size='xlarge']) {
      --mdc-dialog-width: 100%;
    }
  }

  :host([size='fullscreen']) {
    --mdc-dialog-width: 100%;
    height: 100%;
    border: none;
    border-radius: 0;
    max-height: 100vh;
  }

  :host {
    width: var(--mdc-dialog-width);
    height: var(--mdc-dialog-height);
    max-width: 100%;
    max-height: calc(100vh - 2rem);
  }

  :host::part(header-section),
  :host::part(body),
  :host::part(footer) {
    display: flex;
    align-self: stretch;
  }

  :host::part(header-section) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  :host::part(header) {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    width: 100%;
  }

  :host::part(header-text) {
    width: calc(100% - 2rem);
    color: var(--mdc-dialog-header-text-color);
  }

  :host::part(description-text) {
    color: var(--mdc-dialog-description-text-color);
  }

  :host::part(body) {
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: 100%;
    width: 100%;
    padding-top: 1rem;
  }

  :host::part(footer) {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    justify-content: flex-end;
  }

  :host::part(dialog-close-btn) {
    position: absolute;
    top: var(--mdc-dialog-padding);
    right: var(--mdc-dialog-padding);
  }

  :host(:dir(rtl))::part(dialog-close-btn) {
    right: auto;
    left: var(--mdc-dialog-padding);
  }

  mdc-text::part(text) {
    margin: 0;
  }
`;

export default [styles];
