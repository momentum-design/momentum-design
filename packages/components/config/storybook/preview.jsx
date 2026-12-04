import '@momentum-design/fonts/dist/css/fonts.css';
import '@momentum-design/tokens/dist/css/components/complete.css';
import { setCustomElementsManifest } from '@storybook/web-components';
import { setupDocs } from '@momentum-design/storybook-addon-docs';

import customElements from '../../dist/custom-elements.json';

import { themes } from './themes';
import { withThemeProvider } from './provider/themeProvider';
import { withIconProvider } from './provider/iconProvider';
import { withIllustrationProvider } from './provider/illustrationProvider';
import { withCssPropertyProvider } from './provider/cssPropertyProvider';
import { storyDescription } from './provider/storyDescription';
import { cssPartEnhancer } from './enhancers/cssPartEnhancer';
import { cssPropertyEnhancer } from './enhancers/cssPropertyEnchancer';
import { cssCustomStateEnhancer } from './enhancers/cssCustomStateEnhancer';
import { eventsEnhancer } from './enhancers/eventsEnhancer';
import { disableSlotControls } from './enhancers/disableSlotControls';
import { sortArgTypes } from './enhancers/sortArgTypes';
import { withSpatialNavigationProviderDecorator } from './provider/spatialNavigationProviderDecorator';
import { withMotionProvider } from './provider/motionProvider';

const cssProperties = [];

function collectCssProperties(declaration) {
  if (declaration.cssProperties) {
    declaration.cssProperties.forEach(property => {
      if (!cssProperties.includes(property.name)) {
        cssProperties.push(property.name);
      }
    });
  }
}

function refactorCustomElements(customElements) {
  const toCamelCase = str => str.replace(/-([a-z])/g, g => g[1].toUpperCase());

  customElements.modules.forEach(module => {
    module.declarations.forEach(declaration => {
      // Collect CSS properties
      collectCssProperties(declaration);

      // modify css parts to start with Part Name:
      const mappedParts = declaration.cssParts?.map(part => ({
        ...part,
        name: `Shadow Part Name: "${part.name}"`,
      }));

      const mappedEvents = declaration.events
        ?.filter(event => !!event.name)
        .map(event => ({
          ...event,
          name: `Event Name: "${event.name}"`,
        }));

      const mappedSlots = declaration.slots?.map(slot =>
        slot.name === 'default' ? slot : { ...slot, name: `Slot Name: "${slot.name}"` },
      );
      const attributesMap = new Set(declaration?.attributes?.map(attr => toCamelCase(attr.name)));
      // Filter members based on attributesMap
      const filteredMembers = declaration.members?.filter?.(member => !attributesMap.has(member.name)) ?? [];
      Object.assign(declaration, {
        members: filteredMembers,
        cssParts: mappedParts,
        events: mappedEvents,
        slots: mappedSlots,
      });
    });
  });

  return customElements;
}

// Clone the raw manifest before `refactorCustomElements` mutates it, so the
// component inspector addon can read the original slot / shadow-part names.
const rawCustomElementsManifest = structuredClone(customElements);

const refactoredCustomElements = refactorCustomElements(customElements);

setCustomElementsManifest(refactoredCustomElements);

const knowledgeBaseMarkdown = import.meta.glob('../../src/components/*/knowledge-base/*.component.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

setupDocs({ markdown: knowledgeBaseMarkdown });

const preview = {
  parameters: {
    a11y: {
      options: {
        runOnly: {
          type: 'tag',
          values: ['best-practice', 'wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'],
        },
      },
    },
    docs: {
      source: {
        excludeDecorators: true,
      },
    },
    actions: { argTypesRegex: '^on[A-Z].*' },
    backgrounds: {
      disable: true,
      grid: {
        disable: true,
      },
    },
    controls: {
      disableSaveFromUI: true,
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    codePreview: {
      customElements,
      languages: [
        {
          id: 'lit',
          label: 'Lit',
          format: 'html',
          type: 'base',
          status: 'active',
        },
        {
          id: 'react',
          label: 'React',
          format: 'jsx',
          type: 'inherit',
          status: 'active',
        },
      ],
      initialLanguageId: 'lit',
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Introduction',
          'Setup',
          'Styling',
          'Attributes',
          'Styles',
          'Providers',
          'Components',
          ['Docs', 'Accessibility', 'Example'],
          'Widgets',
          ['Docs', 'Accessibility', 'Example'],
          'Work In Progress',
          ['Docs', 'Accessibility', 'Example'],
          'Internal',
          ['Docs', 'Accessibility', 'Example'],
        ],
        locales: 'en-US',
      },
    },
    direction: 'ltr',
    customElementsManifest: refactoredCustomElements,
    componentInspector: {
      customElements: rawCustomElementsManifest,
      prefix: 'mdc-',
      contentContainer: '.backgroundGradient',
    },
  },
  decorators: [
    withSpatialNavigationProviderDecorator,
    storyDescription,
    withCssPropertyProvider(cssProperties),
    withThemeProvider,
    withIconProvider,
    withIllustrationProvider,
    withMotionProvider,
  ],
  globalTypes: {
    theme: {
      description: 'Global theme for components',
      defaultValue: themes[0].displayName,
      toolbar: {
        // The label to show for this toolbar item
        title: 'Theme',
        icon: 'globe',
        // Array of plain string values or MenuItem shape (see below)
        items: themes.map(theme => theme.displayName),
        // Change title based on selected value
        dynamicTitle: true,
      },
    },
    motion: {
      description: 'Motion mode applied through mdc-motionprovider. More details in the "Motion Provider" docs',
      defaultValue: 'off',
      toolbar: {
        title: 'Motion',
        // @storybook/icons bundled with Storybook 9 has no SparkleIcon, so the closest legacy icon is used.
        icon: 'lightning',
        items: [
          { value: 'off', title: 'Motion Off' },
          { value: 'full', title: 'Motion Full' },
          { value: 'system', title: 'Motion System (prefers-reduced-motion)' },
        ],
        dynamicTitle: true,
      },
    },
    spatialNavigation: {
      description: 'Enable or disable spatial navigation. More details in the "Spatial Navigation Provider" docs',
      defaultValue: 'disabled',
      toolbar: {
        title: 'Spatial Navigation',
        icon: 'compass',
        items: [
          { value: 'arrows', title: 'Spatial Nav On - Arrow keys + Enter + Esc' },
          { value: 'awsd', title: 'Spatial Nav On - AWSD + E + Q' },
          { value: 'arrowsWithWrapper', title: 'Spatial Nav On with Wrapper - Arrow keys + Enter + Esc' },
          { value: 'awsdWithWrapper', title: 'Spatial Nav On with Wrapper - AWSD + E + Q' },
          { value: 'disabled', title: 'Spatial Nav Off' },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export const argTypesEnhancers = [
  cssPartEnhancer,
  cssPropertyEnhancer,
  cssCustomStateEnhancer,
  disableSlotControls,
  eventsEnhancer,
  sortArgTypes,
];

export default preview;
