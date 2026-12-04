# Hiding content with an animated exit

## Background

`display: none` removes an element completely. The element is not painted, takes
no space, cannot be focused or clicked, and is removed from the accessibility
tree. That makes it the right choice when content hides instantly.

`display` cannot interpolate, so an exit animation (visible to hidden) ends the
moment `display: none` applies. Keeping `display` for the length of the exit
needs `transition-behavior: allow-discrete`, which Firefox does not support for
`display`
([MDN browser compatibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transition-behavior#browser_compatibility),
[Firefox bug 1882408](https://bugzil.la/1882408)). The motion tokens therefore
never transition `display`, which
`packages/assets/tokens/src/tests/animation.post.test.ts` enforces.

## Rule

- Use `display: none` when content hides without an exit animation.
- Do not use `display: none` for content whose change from visible to hidden is
  animated. Use the pattern below instead.
- Never transition `display`, and never add
  `transition-behavior: allow-discrete` to animate `display`.

## Implementation

Combine the techniques below so the hidden state matches `display: none`:

| `display: none` effect              | Replacement                           | Takes effect                                     |
| ----------------------------------- | ------------------------------------- | ------------------------------------------------ |
| Not painted                         | `opacity: 0` and `visibility: hidden` | When the exit transition ends                    |
| Not focusable                       | `inert`, then `visibility: hidden`    | `inert` immediately, `visibility` after the exit |
| Removed from the accessibility tree | `inert`, then `visibility: hidden`    | `inert` immediately, `visibility` after the exit |
| Not clickable                       | `inert`                               | Immediately                                      |
| Descendants cannot opt out          | `inert`                               | Immediately                                      |
| Takes no space                      | A layout technique from step 3 below  | During the exit                                  |

### 1. Hide with `visibility` in CSS

Set `opacity: 0` and `visibility: hidden` in the hidden state and use the fade
tokens. `--mds-transition-fade-out` transitions `opacity` and `visibility` with
the same timing. `--mds-transition-fade-in` transitions only `opacity`, so
`visibility` becomes `visible` immediately on entrance.

When one of its values is `visible`, `visibility` interpolates as a discrete
step that is `visible` between the start and the end of the transition, and
takes the start value at the start
([MDN: visibility interpolation](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/visibility#interpolation)).
On exit it therefore stays `visible` until the fade ends. This needs no
`allow-discrete`. When motion is off, the transition resolves to `none` and
`visibility` changes immediately.

Do not transition `visibility` on entrance. At the start of a hidden-to-visible
transition the content is still `hidden`, so calling `focus()` as the content is
shown, for example to move focus into a dialog, fails. Blink returns the start
value for any progress up to 0, see `CSSVisibilityNonInterpolableValue` in
[css_visibility_interpolation_type.cc](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/core/animation/css_visibility_interpolation_type.cc).
`packages/assets/tokens/src/tests/animation.post.test.ts` checks that
`--mds-transition-fade-in` does not transition `visibility`.

```css
.body-section {
  opacity: 0;
  visibility: hidden;
  --mdc-motion-transition: var(--mdc-motion-enabled)
    var(--mds-transition-fade-out);
  transition: var(--mdc-motion-transition, none);
}

:host([expanded]) .body-section {
  opacity: 1;
  visibility: visible;
  --mdc-motion-transition: var(--mdc-motion-enabled)
    var(--mds-transition-fade-in);
}
```

`visibility` must not become `hidden` while the exit is still visible. Pair it
with the fade tokens so it hides when `opacity` reaches 0. If an exit stays
visible longer than the fade, for example a slide without a fade, request a
motion token instead of setting durations in the component.

### 2. Set `inert` on the hidden subtree

`visibility: hidden` only applies once the exit ends, so the content would stay
focusable, clickable and announced while it animates out. Bind `inert` to the
hidden state so these stop immediately:

```ts
html`<div class="body-section" ?inert="${!this.expanded}">...</div>`;
```

`inert` applies to the element and all its flat tree descendants, including
slotted content. Inert content cannot be focused, clicked, selected or edited,
and is excluded from the accessibility tree. Only a modal `<dialog>` can escape
it
([MDN: inert](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert)).

- Set `inert` whenever the hidden content can contain anything focusable,
  clickable or announced, which includes every slot. Purely decorative content
  that is already hidden from assistive technology only needs step 1.
- Put `inert` on an internal shadow DOM wrapper, not the host, so the component
  does not overwrite an `inert` attribute set by the consumer.
- When the hidden content can hold focus, move focus to a logical element, such
  as the trigger, before hiding it. Like `display: none`, `inert` drops focus
  from the content and does not move it anywhere useful.

### 3. Remove the hidden content from layout

`visibility: hidden` keeps the element's space. Use one of these:

- **Out of flow:** content that is already `position: absolute` or
  `position: fixed`, such as overlays, needs nothing more.
- **Collapsed grid track:** animate `grid-template-rows` between `1fr` and `0fr`
  with `--mds-transition-expand` and `--mds-transition-collapse`. Give the
  single grid child `min-height: 0` and `overflow: hidden`.
- **Collapsed inline size:** animate `width` with
  `--mds-transition-inline-entrance` and `--mds-transition-inline-exit`, and
  hide the overflow.

### Reference implementation

`mdc-accordionbutton` combines all three steps for its body. See `.body-section`
in
[accordionbutton.styles.ts](../src/components/accordionbutton/accordionbutton.styles.ts)
and `renderBody()` in
[accordionbutton.component.ts](../src/components/accordionbutton/accordionbutton.component.ts).

## Don't

- **`opacity: 0` alone:** the content stays focusable, clickable and announced.
- **`aria-hidden="true"` on content with focusable elements:** keyboard users
  reach controls that screen readers do not announce.
- **Transitioning `display` with `allow-discrete`:** Firefox does not support
  it, see [Background](#background).
- **`content-visibility: hidden`:** only supported from Firefox 125 and Safari
  18
  ([MDN browser compatibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility#browser_compatibility)).
- **Applying `display: none` on `transitionend`:** the event does not fire when
  there is no transition, such as when motion is off, or when the transition is
  cancelled
  ([MDN: transitionend](https://developer.mozilla.org/en-US/docs/Web/API/Element/transitionend_event)).
  Motion in this library is CSS only.

## Caveats

- Browsers without `inert` (Firefox before 112, Safari before 15.5) hide the
  content from focus and assistive technology only when the exit ends.
- A descendant with `visibility: visible` is shown inside a `visibility: hidden`
  parent. `inert` still keeps it unfocusable and out of the accessibility tree,
  but it is painted. Do not set `visibility: visible` on descendants of hideable
  content.
- Content hidden with `inert` is excluded from find-in-page only in Chrome 124+
  and Firefox 120+, not in Safari
  ([MDN browser compatibility](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert#browser_compatibility)).
- Hidden content is still laid out, unlike content with `display: none`.
- Do not transition `visibility` with a `cubic-bezier()` easing whose y values
  leave the range 0 to 1. Those values make `visibility` jump to the nearer end
  state during the transition.

## Testing

Test the hidden state with motion `full` and `off`:

- Pressing Tab skips the hidden content.
- The hidden content is not in the accessibility tree.
- During the exit, only `inert` hides the content. Playwright's `getByRole` and
  `toBeHidden` do not account for `inert`. Check focus by pressing Tab, and
  check the accessibility tree with the Chromium DevTools Protocol
  `Accessibility.getPartialAXTree` command, as in
  [accordionbutton.e2e-test.ts](../src/components/accordionbutton/accordionbutton.e2e-test.ts).
