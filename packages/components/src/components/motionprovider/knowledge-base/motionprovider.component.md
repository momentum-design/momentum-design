---
title: Motion provider
summary:
  Usage, guidelines, and accessibility for the mdc-motionprovider component — a
  non-visual wrapper that tells the components inside it whether motion is off,
  full, or follows the operating system.
tier: 3
component: motionprovider
---

## Overview

The `mdc-motionprovider` scopes the Momentum motion and animation tokens to the
content inside it and publishes whether that content should run motion. It lets
an application respect a user's motion preference from one place. The provider
only sends a signal; each component decides how to apply its own motion tokens
when it reads that signal.

### When to use

- Use `mdc-motionprovider` `system` to follow the operating system
  `prefers-reduced-motion` setting for everything inside it; this is the right
  choice for most production applications.
- Use `mdc-motionprovider` `off` (the default) to disable motion for a region
  regardless of the operating system, for example an in-app "reduce motion"
  preference or a low-power mode.
- Use `mdc-motionprovider` `full` for a region that must keep motion enabled
  regardless of the operating system, for example a product demo.
- Use a nested `mdc-motionprovider` when one region needs a different motion
  mode than its surroundings.

### When not to use

- Do not use `mdc-motionprovider` to control animation that does not read the
  signal, such as JavaScript-driven animation or hardcoded CSS durations. Handle
  `prefers-reduced-motion` in that code directly.
- Do not use `mdc-motionprovider` to apply a theme. Use `mdc-themeprovider`
  instead.
- Do not use `mdc-motionprovider` to turn off essential feedback. Disabled
  motion removes decorative movement, so keep state changes understandable
  without animation.

## Guidelines

### Developer usage

Import and use the component via its React wrapper or directly as a custom
element:

```tsx
import '@momentum-design/components/dist/components/motionprovider/index.js'; // custom element registration
// or via React wrapper
import { MotionProvider } from '@momentum-design/components/dist/react';
```

Load the Momentum motion token stylesheets that the provider scopes. The
provider adds the existing `mds-motion` and `mds-animation` classes to itself,
so the tokens those classes define apply to everything inside it:

```js
import '@momentum-design/tokens/dist/css/motion/complete.css';
import '@momentum-design/tokens/dist/css/motion/animation.css';
```

Minimal markup example:

```html
<mdc-motionprovider motion="system">
  <!-- app or section content -->
</mdc-motionprovider>
```

Switching modes:

```js
document.querySelector('mdc-motionprovider').motion = 'full';
```

**Reading the signal in a component.** The provider sets three inherited custom
properties on itself. They cross shadow boundaries, and the closest provider
wins:

| Custom property                   | Motion disabled                | Motion enabled                                    | Use for                                                               |
| --------------------------------- | ------------------------------ | ------------------------------------------------- | --------------------------------------------------------------------- |
| `--mdc-motion-enabled`            | `initial` (guaranteed-invalid) | An empty value                                    | Opting complete transition tokens in without duplicating their timing |
| `--mdc-motion-reduced-transition` | `none`                         | not set (`initial`, the guaranteed-invalid value) | Whole `--mds-transition-*` shorthand tokens                           |
| `--mdc-motion-scale`              | `0`                            | `1`                                               | Multiplying `--mds-motion-duration-*`, delay, and stagger values      |

A component opts in with a component-local custom property. The empty enabled
signal leaves the named token intact; an invalid or missing signal invalidates
the local property and selects `none`:

```css
.element {
  --local-motion-transition: var(--mdc-motion-enabled)
    var(--mds-transition-grow-shrink);
  transition: var(--local-motion-transition, none);
}
```

Without a provider, none of these signals is set and new effects do not run.
Keep each complete comma-separated transition list inside the local property so
the gate covers every property. Duration, easing, and delay remain owned by the
named tokens, including consumer overrides.

Existing progress-bar width and toggle-track background transitions keep their
original shorthand as the no-provider fallback. Their outer
`--mdc-motion-reduced-transition` gate still selects `none` inside an off
provider. Do not copy those legacy fallbacks into new effects.

### Composition

- Wrap the application root, or any subtree that should share one motion mode,
  with a single `mdc-motionprovider`.
- Nest a second provider only when a region genuinely needs a different mode;
  the closest provider wins for its subtree.
- Place `mdc-motionprovider` inside or outside `mdc-themeprovider`; the two are
  independent and do not read each other's state.
- The provider renders only its slotted children and has no UI of its own.

### Property/Attribute details

| Option   | Intent                                                                                                                                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `motion` | `off` disables motion regardless of the operating system. `full` enables motion regardless of the operating system. `system` follows `prefers-reduced-motion`. Default is `off`. Invalid values fall back to `off`. |

The default is `off`, so a provider without a `motion` attribute disables
motion. Set `motion="system"` when the application should respect the operating
system preference and still show motion to users who have none.

For the tokens the provider scopes and how to use them, see the tokens package
[Motion](../../../../../assets/tokens/knowledge-base/motion.md) guide.

### Limitations

- **CSS only** — this integration adds no animation timers, phases, frame
  scheduling, or lifecycle delays. Transitions start from existing component
  state, from elements that Lit re-creates when content changes, or from
  elements leaving `display: none`.
- **Entrances depend on support** — entrances from `display: none` use
  `@starting-style`. Browsers without it (below Chrome/Edge 117, Firefox 129,
  and Safari 17.5) show the final state immediately. Grid expansion also snaps
  without grid-track interpolation. Do not depend on motion to communicate a
  state change.
- **Exits never animate `display`** — `display` cannot interpolate, so content
  hidden with `display: none` disappears without an exit. Content with an
  animated exit stays rendered and hides with `visibility` and `inert`, as
  described in
  [Hiding content with an animated exit](../../../../conventions/animated-hiding.md).
  The accordion body follows this pattern. Dialogs, popovers, badges, banners,
  toast details, navigation labels, and checkbox and filter chip icons still
  hide with `display: none`, so they exit immediately.
- **Events do not wait for exits** — exits run after the state change. Existing
  events such as `hidden` dispatch immediately, and content with an animated
  exit stays rendered for the exit duration.
- **Removed elements cannot exit** — the overlay backdrop and any element that
  a component removes from the DOM disappear immediately. Only the incoming
  calendar month fades in, because the outgoing month's cells are replaced;
  likewise, only the incoming card check icon animates.
- **Pulses grow but do not overshoot** — badge content changes, stepper status
  changes, and checkbox checks grow the new content from a reduced scale with
  `--mds-transition-grow-shrink`. The token set has no keyframe animation for an
  overshoot. The checkbox grow applies to the check mark so the box keeps its
  color transition.
- **Popover slides are constrained** — popovers slide only when they use
  `disable-flip`, because CSS cannot read the side chosen by automatic
  positioning. Left and right slides mirror in right-to-left layouts only in
  browsers that support `:dir()`. Other popovers fade only.
- **Dropdown panels fade in without expanding** — `mdc-navmenuitem` sets the
  panel `display` inline, which prevents a grid-height expansion and an exit.
  The panel fades in and hides immediately.
- **Tab indicators do not track the previous tab** — the line-tab indicator
  grows from its inline-start edge. Growing from the previously selected tab
  needs JavaScript state.
- **Named token gaps** — the reference composes navigation width/margin motion,
  progress width, and inactive tab-indicator timing from core tokens. This
  integration names those effects `inlineEntrance`, `inlineExit`,
  `progressFill`, and `tabIndicator`. `toggleThumb` preserves the reference
  thumb-travel timing while using a logical margin instead of a
  direction-sensitive transform, keeping existing toggle dimensions and
  supporting the browser baseline. `fadeIn` and `fadeOut` transition `opacity`
  and `visibility`, so content that stays rendered hides when the fade ends.
- **Components opt in** — the provider does not override any token. A component
  only reacts when its styles read the signal described above, so animation that
  does not read it is not affected.
- **No provider, no signal** — outside a provider nothing sets the signal, so a
  component does not honor the operating system preference through this
  mechanism.
- **Stylesheet must be present** — the token values come from the loaded motion
  token stylesheets. Without them the `--mds-*` tokens are undefined.
- **Classes live on the host** — the provider adds `mds-motion` and
  `mds-animation` to its own element and does not remove them.
- **Attribute driven** — the signal follows the `motion` attribute. Setting the
  signal properties on the provider from author styles overrides the mode.
- **No visible UI** — the provider applies styling context to its subtree and
  renders nothing of its own.

## Accessibility

### Built-in features

The motion provider has no role, exposes no ARIA attributes, and does not appear
in the accessibility tree. It is purely a styling wrapper, so it neither adds
nor removes semantics for the content inside it. Its purpose is to let content
honor a user's reduced-motion preference.

### Implementation requirements

#### General

- Set `motion="system"` when the application should respect the operating system
  reduced-motion setting; `full` ignores it.
- If the application offers its own motion preference, bind it to `motion` so
  users can disable motion without changing operating system settings.
- Keep meaning out of animation alone. Disabled motion removes movement, so
  state changes, errors, and progress must still be conveyed by text, color, or
  iconography.
- Handle `prefers-reduced-motion` yourself for any animation that does not read
  the signal.

## Related components

| Component                        | Relationship                                                                                                                        |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `mdc-themeprovider`              | Parallel provider that applies a theme class to its subtree instead of a motion mode.                                               |
| `mdc-responsivesettingsprovider` | Parallel provider that supplies responsive context (media type, popover positioning, fullscreen dialog) instead of motion settings. |
