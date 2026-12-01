# TSDoc per Component

## Background

To allow ease of consumption and export proper documentation per component, we
aim to document every component following certain rules defined below.

## Main TSDoc block

### Description

Describes the component in detail, if it has to be wrapped in providers, if it
works together with other components etc.

### @tagname

Describes the tagname of the component, has to be the same as in the
`component.constants.ts` file. Usage: only once

### @slot

Describes the slots of the component. Usage: can be multiple

### @cssproperty

Describes the CSS Properties of the component, which can be used by consumers to
override styling of the component. Usage: can be multiple

### @csspart

Describes the Shadow Parts of the component, allowing consumers to style
specific elements within the shadow DOM. Usage: can be multiple

### @dependency

Describes the dependencies of the component, indicating which other packages or
modules are required for its functionality. The custom-elements manifest stores
these as `dependencies` entries with `name` and `description` fields. Usage:
can be multiple.

### Property-level tags

The following repeatable block tags add structured property guidance to the
custom-elements manifest under `member.momentum` and, when the property has an
attribute, `attribute.momentum`. Use the normal property description for what
the property does; use these tags for constraints or details that should be
rendered separately.

| Tag | Syntax | Meaning |
| --- | --- | --- |
| `@value` | `@value <value> - <description>` | Documents the meaning of an accepted value. |
| `@requires` | `@requires <property>[=<value>] - <reason>` | States a required property/value condition. |
| `@conflicts` | `@conflicts <property>[=<value>] - <reason>` | States an incompatible property/value condition. |
| `@related` | `@related <property>` | Links a companion property documented with this property. |
| `@a11y` | `@a11y <requirement>` | States an accessibility requirement tied to this property. |

Use the property name as it appears in the component API; use its attribute
name only when it differs and the condition refers specifically to the
attribute. Repeat a tag for each value, condition, related property, or
accessibility requirement.

Example:

```ts
/**
 * Controls the visual treatment of the component.
 *
 * @value primary - Uses the primary treatment.
 * @value secondary - Uses the secondary treatment.
 */
@property({ type: String })
variant = 'primary';

/**
 * Whether to apply the inverted visual treatment.
 *
 * @requires variant=primary - Use the primary treatment when inverted.
 * @related variant
 * @a11y Ensure text and controls retain sufficient contrast.
 */
@property({ type: Boolean })
inverted = false;
```

### @event

Describes an event that can be emitted by the component, detailing the specific
actions or occurrences that can trigger it. Make sure to specify how the event
is passed in React - see existing components for the format. To make sure Events
in React are properly typed, the Events should be added to the `.types.ts`
file - make sure to check existing components on how to do that.

Usage: can be multiple

### @default

Indicates the initial value a property of the component takes if none is
provided. Usage: only once

Example:

```javascript
/**
 * Component description...
 *
 * @tagname mdc-componentname
 *
 * @slot slotname - Description of slot
 * @slot ...
 *
 * @cssproperty --mdc-componentname-attribute - Description of css property
 * @cssproperty ...
 *
 */
class Component {
    ...
```

## Attributes / Properties / Methods block

Every **public attribute / property / method** needs to be documented, directly
above the definition in the class (i.e. above the decorator). Default values
should be documented if appplicable.

Example:

```javascript
/**
 * Description
 *
 * Default: Value
 */
@property({ type: String })
attribute: string = DEFAULTS.ATTRIBUTE;
```

**Private or internal attributes / properties / methods** can be documented with
the `@internal` tag.

Example:

```javascript
/**
 * Description
 *
 * @internal
 */
@state()
private internalState?: string;
```
