import { css, unsafeCSS } from 'lit';

type FocusRingClassMode = 'focus-on-child' | 'parent-to-child';

const hostFitContentStyles = css`
  :host {
    align-items: center;
    display: flex;
    height: fit-content;
    justify-content: center;
    width: fit-content;
  }
`;

const baseHostStyleVariables = css`
  :host {
    --mdc-focus-ring-inner-color: var(--mds-color-theme-focus-default-0);
    --mdc-focus-ring-middle-color: var(--mds-color-theme-focus-default-1);
    --mdc-focus-ring-outer-color: var(--mds-color-theme-focus-default-2);

    --mdc-focus-ring-inner-width: 0.125rem;
    --mdc-focus-ring-middle-width: calc(2 * var(--mdc-focus-ring-inner-width));
    --mdc-focus-ring-outer-width: calc(0.0625rem + var(--mdc-focus-ring-middle-width));

    --mdc-focus-ring-middle-offset: var(--mdc-focus-ring-inner-width);
    --mdc-focus-ring-outer-offset: calc(var(--mdc-focus-ring-inner-width) + var(--mdc-focus-ring-middle-width));
  }
`;

/*
 * Mitigates the blue fringe on the inner edge of the focus ring on transparent elements with rounded corners.
 * Every box-shadow layer shares the same anti-aliased edge at the border box, so the blue layers bleed through
 * the black inner layer there. Repeating the inner color with half the spread overdraws the bleed, while its
 * outer edge stays hidden below the opaque inner layer, so the ring looks the same.
 * See LEARNINGS.md ("Focus ring: inner blue fringe").
 */
const focusRingInnerOverdrawLayer =
  '0 0 0 calc(var(--mdc-focus-ring-inner-width) / 2) var(--mdc-focus-ring-inner-color)';
const focusRingInnerOverdraw = unsafeCSS(Array(8).fill(focusRingInnerOverdrawLayer).join(',\n    '));

const focusRingBoxShadow = css`0 0 0 var(--mdc-focus-ring-inner-width) var(--mdc-focus-ring-inner-color),
    ${focusRingInnerOverdraw},
    0 0 0 var(--mdc-focus-ring-middle-width) var(--mdc-focus-ring-middle-color),
    0 0 0 var(--mdc-focus-ring-outer-width) var(--mdc-focus-ring-outer-color)
  `;

const hostFocusRingStyles = (applyFocusRingOnClass = false, classMode: FocusRingClassMode = 'focus-on-child') => {
  if (applyFocusRingOnClass && classMode === 'focus-on-child') {
    // the child is focused, the child gets the visual focus ring:
    return [
      baseHostStyleVariables,
      css`
        .mdc-focus-ring {
          --mdc-focus-ring-box-shadow-transition: var(--mds-transition-box-shadow-exit);
          --mdc-focus-ring-transition: var(--mdc-motion-enabled) var(--mdc-motion-transition, all 0s),
            var(--mdc-focus-ring-box-shadow-transition);
          transition: var(--mdc-focus-ring-transition, none);
        }
        .mdc-focus-ring:focus-visible {
          outline: none;
        }
        :host([disabled]) .mdc-focus-ring:focus {
          box-shadow: none;
        }
        /* Add focus ring to parent when child is focused. The parent element must have class name mdc-focus-ring */
        /* .mdc-focus-ring:focus-visible, */
        .mdc-focus-ring:focus-within {
          --mdc-focus-ring-box-shadow-transition: var(--mds-transition-box-shadow-entrance);
          position: relative;
          box-shadow: ${focusRingBoxShadow};
        }
        /* Remove focus ring from parent when children has its own focus ring.
            The child element must have class name own-focus-ring */
        .mdc-focus-ring:has(.own-focus-ring:focus-visible) {
          box-shadow: none;
        }

        /* High Contrast Mode */
        @media (forced-colors: active) {
          .mdc-focus-ring:focus-within {
            outline: 0.125rem solid var(--mds-color-theme-focus-default-0);
          }
        }
      `,
    ];
  }

  if (applyFocusRingOnClass && classMode === 'parent-to-child') {
    // the parent is focused, the child gets the visual focus ring:
    return [
      baseHostStyleVariables,
      css`
        :host(.mdc-focus-ring),
        .mdc-focus-ring {
          --mdc-focus-ring-box-shadow-transition: var(--mds-transition-box-shadow-exit);
          --mdc-focus-ring-transition: var(--mdc-motion-enabled) var(--mdc-motion-transition, all 0s),
            var(--mdc-focus-ring-box-shadow-transition);
          transition: var(--mdc-focus-ring-transition, none);
        }
        :host([disabled]:focus) {
          box-shadow: none;
        }
        :host(.mdc-focus-ring:focus-visible),
        :host(:focus-visible) .mdc-focus-ring {
          --mdc-focus-ring-box-shadow-transition: var(--mds-transition-box-shadow-entrance);
          outline: none;
          position: relative;
          box-shadow: ${focusRingBoxShadow};
        }
        /* High Contrast Mode */
        @media (forced-colors: active) {
          :host(.mdc-focus-ring:focus-visible),
          :host(:focus-visible) .mdc-focus-ring {
            outline: 0.125rem solid var(--mds-color-theme-focus-default-0);
          }
        }
      `,
    ];
  }

  // the parent is focused, the parent gets the visual focus ring:
  return [
    baseHostStyleVariables,
    css`
      :host {
        --mdc-focus-ring-box-shadow-transition: var(--mds-transition-box-shadow-exit);
        --mdc-focus-ring-transition: var(--mdc-motion-enabled) var(--mdc-motion-transition, all 0s),
          var(--mdc-focus-ring-box-shadow-transition);
        transition: var(--mdc-focus-ring-transition, none);
      }
      :host([disabled]:focus) {
        box-shadow: none;
      }
      :host(:focus-visible) {
        --mdc-focus-ring-box-shadow-transition: var(--mds-transition-box-shadow-entrance);
        outline: none;
        position: relative;
        box-shadow: ${focusRingBoxShadow};
      }
      /* High Contrast Mode */
      @media (forced-colors: active) {
        :host(:focus-visible) {
          outline: 0.125rem solid var(--mds-color-theme-focus-default-0);
        }
      }
    `,
  ];
};

export { hostFitContentStyles, hostFocusRingStyles, baseHostStyleVariables, focusRingBoxShadow };
