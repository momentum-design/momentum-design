import { css } from 'lit';

const styles = css`
  /*
   * Motion signal for components below the provider. Components opt in by reading it:
   * An empty enabled value allows token shorthands through a component-local custom property.
   * An initial or missing value invalidates that property, selecting its motion-free fallback.
   * This gates complete tokens without duplicating their duration, easing, or delay.
   * The inherited signals make the closest provider win across shadow boundaries.
   */
  :host {
    display: contents;

    --mdc-motion-scale: 0;
    --mdc-motion-reduced-transition: none;
    --mdc-motion-enabled: initial;
  }

  :host([motion='full']),
  :host([motion='system']) {
    --mdc-motion-scale: 1;
    --mdc-motion-reduced-transition: initial;
    --mdc-motion-enabled: ;
  }

  @media (prefers-reduced-motion: reduce) {
    :host([motion='system']) {
      --mdc-motion-scale: 0;
      --mdc-motion-reduced-transition: none;
      --mdc-motion-enabled: initial;
    }
  }
`;

export default [styles];
