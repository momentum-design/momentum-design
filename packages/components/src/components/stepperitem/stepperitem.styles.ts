import { css } from 'lit';

import { hostFitContentStyles, hostFocusRingStyles } from '../../utils/styles';

const styles = css`
  :host {
    gap: 0.5rem;
    border-radius: 0.25rem;
    cursor: pointer;

    --mdc-stepperitem-status-container-background: transparent;
    --mdc-stepperitem-status-container-border-color: transparent;
    --mdc-stepperitem-label-color: var(--mds-color-theme-text-primary-normal);
    --mdc-stepperitem-help-text-color: var(--mds-color-theme-text-secondary-normal);
    --mdc-stepperitem-label-container-background: transparent;
  }

  :host([variant='stacked']) {
    flex-direction: column;
    min-inline-size: 0;
    text-align: center;
  }

  :host::part(label) {
    color: var(--mdc-stepperitem-label-color);
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-object-color);
    transition: var(--mdc-motion-transition, none);
  }
  :host::part(help-text) {
    color: var(--mdc-stepperitem-help-text-color);
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-object-color);
    transition: var(--mdc-motion-transition, none);
  }

  :host::part(status-container) {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background-color: var(--mdc-stepperitem-status-container-background);
    border: 1px solid var(--mdc-stepperitem-status-container-border-color);
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-background-color),
      var(--mds-transition-border-color);
    transition: var(--mdc-motion-transition, none);
  }

  :host::part(step-number) {
    color: var(--mdc-stepperitem-label-color);
  }

  :host::part(status-icon),
  :host::part(step-number) {
    opacity: 1;
    transform: none;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-object-color),
      var(--mds-transition-fade-in), var(--mds-transition-grow-shrink);
    transition: var(--mdc-motion-transition, none);
  }

  @starting-style {
    :host::part(status-icon),
    :host::part(step-number) {
      opacity: 0;
      transform: scale(0.9);
    }
  }

  :host::part(status-spinner) {
    --mdc-spinner-size: 1rem;
  }

  :host::part(label-container) {
    background-color: var(--mdc-stepperitem-label-container-background);
    border-radius: 0.5rem;
    padding: 0.25rem 0.5rem;
    --mdc-motion-transition: var(--mdc-motion-enabled) var(--mds-transition-background-color);
    transition: var(--mdc-motion-transition, none);
  }

  :host([status='error-current']),
  :host([status='error-incomplete']) {
    --mdc-stepperitem-help-text-color: var(--mds-color-theme-text-error-normal);
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-background-alert-error-normal);
  }

  :host([status='error-current'])::part(help-text-container),
  :host([status='error-incomplete'])::part(help-text-container) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
  }

  :host([status='completed'])::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-control-active-normal);
  }
  :host([status='completed'])::part(status-icon) {
    --mdc-icon-fill-color: var(--mds-color-theme-inverted-text-primary-normal);
  }
  :host([status='current'])::part(status-container),
  :host([status='loading'])::part(status-container) {
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-control-active-normal);
  }
  :host([status='error-current'])::part(status-container) {
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-outline-cancel-normal);
    --mdc-stepperitem-status-container-background: none;
  }
  :host([status='error-incomplete'])::part(status-container),
  :host([status='not-started'])::part(status-container) {
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-outline-secondary-normal);
    --mdc-stepperitem-status-container-background: none;
  }

  :host([status='error-current'])::part(help-icon),
  :host([status='error-incomplete'])::part(help-icon) {
    --mdc-icon-fill-color: var(--mds-color-theme-text-error-normal);
    flex-shrink: 0;
  }

  :host(:hover) {
    --mdc-stepperitem-label-container-background: var(--mds-color-theme-background-primary-hover);
  }
  :host(:active) {
    --mdc-stepperitem-label-container-background: var(--mds-color-theme-background-primary-active);
  }

  :host([status='completed']:hover)::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-control-active-hover);
  }
  :host([status='completed']:active)::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-control-active-active);
  }

  :host([status='current']:hover)::part(status-container),
  :host([status='loading']:hover)::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-outline-secondary-normal);
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-control-active-hover);
  }
  :host([status='current']:active)::part(status-container),
  :host([status='loading']:active)::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-background-secondary-active);
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-control-active-hover);
  }

  :host([status='not-started']:hover)::part(status-container),
  :host([status='error-incomplete']:hover)::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-background-secondary-hover);
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-outline-secondary-normal);
  }
  :host([status='not-started']:active)::part(status-container),
  :host([status='error-incomplete']:active)::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-background-secondary-active);
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-outline-secondary-normal);
  }

  :host([status='error-current']:hover)::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-background-secondary-hover);
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-outline-cancel-normal);
  }
  :host([status='error-current']:active)::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-background-secondary-active);
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-outline-cancel-normal);
  }

  :host([status='error-current']:hover)::part(help-icon),
  :host([status='error-incomplete']:hover)::part(help-icon) {
    --mdc-icon-fill-color: var(--mds-color-theme-text-error-hover);
  }
  :host([status='error-current']:hover),
  :host([status='error-incomplete']:hover) {
    --mdc-stepperitem-help-text-color: var(--mds-color-theme-text-error-hover);
  }
  :host([status='error-current']:hover)::part(help-icon),
  :host([status='error-incomplete']:hover)::part(help-icon) {
    --mdc-icon-fill-color: var(--mds-color-theme-text-error-active);
  }

  :host([status='error-current']:active),
  :host([status='error-incomplete']:active) {
    --mdc-stepperitem-help-text-color: var(--mds-color-theme-text-error-active);
  }

  :host([variant='stacked'])::part(label-container) {
    inline-size: max-content;
    max-inline-size: 100%;
  }

  :host([variant='stacked'])::part(label),
  :host([variant='stacked'])::part(help-text) {
    display: -webkit-box;
    max-inline-size: 100%;
    min-inline-size: 0;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    overflow-wrap: anywhere;
    text-overflow: ellipsis;
    white-space: normal;
  }

  :host([disabled]),
  :host([disabled]:hover),
  :host([disabled]:active) {
    cursor: default;
    user-select: none;

    --mdc-stepperitem-label-color: var(--mds-color-theme-text-primary-disabled);
    --mdc-stepperitem-help-text-color: var(--mds-color-theme-text-primary-disabled);
    --mdc-stepperitem-label-container-background: transparent;
  }

  :host([disabled])::part(status-container),
  :host([disabled]:hover)::part(status-container),
  :host([disabled]:active)::part(status-container) {
    --mdc-stepperitem-status-container-background: transparent;
    --mdc-stepperitem-status-container-border-color: var(--mds-color-theme-outline-primary-disabled);
  }

  :host([disabled])::part(status-icon),
  :host([disabled]:hover)::part(status-icon),
  :host([disabled]:active)::part(status-icon),
  :host([disabled])::part(help-icon),
  :host([disabled]:hover)::part(help-icon),
  :host([disabled]:active)::part(help-icon) {
    --mdc-icon-fill-color: var(--mds-color-theme-text-primary-disabled);
  }

  :host([disabled][status='completed'])::part(status-container),
  :host([disabled][status='completed']:hover)::part(status-container),
  :host([disabled][status='completed']:active)::part(status-container) {
    --mdc-stepperitem-status-container-background: var(--mds-color-theme-control-active-disabled);
    --mdc-stepperitem-status-container-border-color: transparent;
  }

  :host([disabled][status='completed'])::part(status-icon) {
    --mdc-icon-fill-color: var(--mds-color-theme-inverted-text-primary-disabled);
  }

  :host([disabled])::part(status-spinner) {
    --mdc-spinner-default-color: var(--mds-color-theme-text-primary-disabled);
  }
`;

export default [hostFitContentStyles, styles, ...hostFocusRingStyles()];
