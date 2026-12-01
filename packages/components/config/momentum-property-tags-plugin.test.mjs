import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { create, ts } from '@custom-elements-manifest/analyzer';

import pluginModule from './momentum-property-tags-plugin.js';

const require = createRequire(import.meta.url);
const analyzerDirectory = path.dirname(require.resolve('@custom-elements-manifest/analyzer'));
const { litPlugin } = await import(
  pathToFileURL(path.join(analyzerDirectory, 'src/features/framework-plugins/lit/lit.js'))
);
const { momentumPropertyTagsPlugin } = pluginModule;

const mixinSource = `
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';

type Constructor<T = {}> = new (...args: any[]) => T;

export const ColorMixin = <T extends Constructor<LitElement>>(superClass: T) => {
  class InnerMixinClass extends superClass {
    /**
     * Color of the component.
     * @value default - Uses the default color.
     * @value accent - Uses the accent color.
     * @requires variant=primary - The accent color is only available with the primary variant.
     * @requires label - A label is required.
     * @related variant
     * @related disabled
     * @a11y Provide an accessible name when no visible label is rendered.
     */
    @property({ type: String })
    color: string = 'default';
  }
  return InnerMixinClass;
};
`;

const componentSource = `
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { ColorMixin } from './mixin';

/**
 * @tagname x-thing
 * @dependency mdc-icon
 * @dependency mdc-text - Renders the component label.
 */
export class Thing extends ColorMixin(LitElement) {
  /**
   * Specifies the component size.
   * @value 20 - Extra small.
   * @conflicts inverted=true - Inverted styling is unavailable at this size.
   */
  @property({ type: Number, attribute: 'custom-size' })
  size: number = 32;

  /**
   * @internal
   * @value hidden - Must not be exposed in generated public metadata.
   */
  @property({ type: String })
  internalLabel = '';

  /**
   * @value secret - Must not be exposed in generated public metadata.
   */
  @property({ type: String })
  private internalSize = '';

  @property({ type: Boolean })
  disabled = false;
}
`;

function createManifest(sources, plugins = []) {
  const modules = Object.entries(sources).map(([fileName, source]) =>
    ts.createSourceFile(fileName, source, ts.ScriptTarget.ES2015, true),
  );

  return create({
    modules,
    plugins: [...litPlugin(), momentumPropertyTagsPlugin(), ...plugins],
    context: { dev: false, thirdPartyCEMs: [] },
  });
}

function getDeclaration(manifest, name) {
  return manifest.modules.flatMap(module => module.declarations ?? []).find(declaration => declaration.name === name);
}

await test('maps repeatable property tags to fields, generated attributes, mixin descendants, and component dependencies', () => {
  const manifest = createManifest({
    'mixin.ts': mixinSource,
    'thing.ts': componentSource,
  });
  const thing = getDeclaration(manifest, 'Thing');
  const size = thing.members.find(member => member.name === 'size');
  const color = thing.members.find(member => member.name === 'color');
  const sizeAttribute = thing.attributes.find(attribute => attribute.name === 'custom-size');
  const colorAttribute = thing.attributes.find(attribute => attribute.name === 'color');

  assert.deepEqual(thing.dependencies, [
    { name: 'mdc-icon', description: '' },
    { name: 'mdc-text', description: 'Renders the component label.' },
  ]);
  assert.deepEqual(size.momentum, {
    values: [{ value: '20', description: 'Extra small.' }],
    conflicts: [{ property: 'inverted', value: 'true', description: 'Inverted styling is unavailable at this size.' }],
  });
  assert.deepEqual(sizeAttribute.momentum, size.momentum);
  assert.deepEqual(color.momentum, {
    values: [
      { value: 'default', description: 'Uses the default color.' },
      { value: 'accent', description: 'Uses the accent color.' },
    ],
    requires: [
      {
        property: 'variant',
        value: 'primary',
        description: 'The accent color is only available with the primary variant.',
      },
      { property: 'label', description: 'A label is required.' },
    ],
    related: ['variant', 'disabled'],
    a11y: ['Provide an accessible name when no visible label is rendered.'],
  });
  assert.deepEqual(colorAttribute.momentum, color.momentum);
  assert.equal(color.inheritedFrom.name, 'ColorMixin');
  assert.equal(thing.members.find(member => member.name === 'internalLabel')?.momentum, undefined);
  assert.equal(thing.members.find(member => member.name === 'internalSize')?.momentum, undefined);
});

await test('does not add empty metadata or dependencies when tags are absent', () => {
  const manifest = createManifest({
    'plain.ts': `
      import { LitElement } from 'lit';
      import { property } from 'lit/decorators.js';
      export class PlainElement extends LitElement {
        @property({ type: Boolean })
        disabled = false;
      }
    `,
  });
  const plainElement = getDeclaration(manifest, 'PlainElement');

  assert.equal(Object.hasOwn(plainElement, 'dependencies'), false);
  assert.equal(
    Object.hasOwn(
      plainElement.members.find(member => member.name === 'disabled'),
      'momentum',
    ),
    false,
  );
});

await test('preserves {@link} targets in property tag text', () => {
  const manifest = createManifest({
    'link.ts': `
      import { LitElement } from 'lit';
      import { property } from 'lit/decorators.js';
      export class LinkElement extends LitElement {
        /**
         * @a11y See {@link Button} for labels.
         */
        @property({ type: String })
        size = 'small';
      }
    `,
  });
  const size = getDeclaration(manifest, 'LinkElement').members.find(member => member.name === 'size');

  assert.deepEqual(size.momentum.a11y, ['See Button for labels.']);
});

await test('maps property tags from getter accessors to manifest members and attributes', () => {
  const manifest = createManifest({
    'getter.ts': `
      import { LitElement } from 'lit';
      import { property } from 'lit/decorators.js';
      export class GetterElement extends LitElement {
        /**
         * @value small - 432px width.
         */
        @property({ type: String, reflect: true })
        get size(): string {
          return 'small';
        }
      }
    `,
  });
  const getterElement = getDeclaration(manifest, 'GetterElement');
  const size = getterElement.members.find(member => member.name === 'size');
  const sizeAttribute = getterElement.attributes.find(attribute => attribute.name === 'size');

  assert.deepEqual(size.momentum, {
    values: [{ value: 'small', description: '432px width.' }],
  });
  assert.deepEqual(sizeAttribute.momentum, size.momentum);
});

await test('rejects malformed property conditions instead of silently omitting them', () => {
  assert.throws(
    () =>
      createManifest({
        'invalid.ts': `
          import { LitElement } from 'lit';
          import { property } from 'lit/decorators.js';
          export class InvalidElement extends LitElement {
            /**
             * @requires variant=
             */
            @property({ type: String })
            size = 'small';
          }
        `,
      }),
    /@requires must use <property>=<value>/,
  );
});
