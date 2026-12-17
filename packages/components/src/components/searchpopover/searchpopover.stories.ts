import type { Meta, StoryObj, Args } from '@storybook/web-components';
import { ifDefined } from 'lit/directives/if-defined.js';
import '.';
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { action } from 'storybook/actions';

import { classArgType, styleArgType } from '../../../config/storybook/commonArgTypes';
import { hideControls } from '../../../config/storybook/utils';
import '../inputchip';
import '../chip';
import '../list';
import '../listitem';
import '../text';
import '../banner';
import '../button';
import '../menuitem';
import '../menupopover';
import { AUTO_CAPITALIZE, AUTO_COMPLETE } from '../input/input.constants';

const allItems = [
  'Apple',
  'Banana',
  'Orange',
  'Grapes',
  'Pineapple',
  'Mango',
  'Strawberry',
  'Blueberry',
  'Watermelon',
  'Kiwi',
];

const renderSearchPopover = (args: Args, extraContent?: TemplateResult) => {
  const filteredItems = new Set(allItems.filter(item => item.toLowerCase().includes(args.value.toLowerCase())));

  return html` <mdc-searchpopover
    @input="${action('oninput')}"
    @change="${action('onchange')}"
    @focus="${action('onfocus')}"
    @blur="${action('onblur')}"
    @clear="${action('onclear')}"
    @chipRemove="${action('onChipRemove')}"
    label="${args.label}"
    placeholder="${args.placeholder}"
    name="${args.name}"
    value="${args.value}"
    ?disabled="${args.disabled}"
    id="${args.id}"
    data-aria-label="${ifDefined(args['data-aria-label'])}"
    clear-aria-label="${ifDefined(args['clear-aria-label'])}"
    class="${args.class}"
    style="${args.style}"
    ?readonly="${args.readonly}"
    maxlength="${ifDefined(args.maxlength)}"
    minlength="${ifDefined(args.minlength)}"
    autocapitalize="${ifDefined(args.autocapitalize)}"
    ?auto-focus-on-mount="${args['auto-focus-on-mount']}"
    autocomplete="${ifDefined(args.autocomplete)}"
    dirname="${ifDefined(args.dirname)}"
    pattern="${ifDefined(args.pattern)}"
    list="${ifDefined(args.list)}"
    size="${ifDefined(args.size)}"
    ?display-popover="${args['display-popover']}"
    popover-aria-label="${ifDefined(args['popover-aria-label'])}"
  >
    <mdc-list> ${Array.from(filteredItems).map(item => html`<mdc-listitem label="${item}"></mdc-listitem>`)} </mdc-list>
    ${extraContent}
  </mdc-searchpopover>`;
};
const meta: Meta = {
  title: 'Widgets/searchpopover',
  tags: ['autodocs'],
  component: 'mdc-searchpopover',
  render: args => renderSearchPopover(args),
  argTypes: {
    'display-popover': {
      control: 'boolean',
    },
    label: {
      control: 'text',
    },
    placeholder: {
      control: 'text',
    },
    id: {
      control: 'text',
    },
    name: {
      control: 'text',
    },
    value: {
      control: 'text',
    },
    disabled: {
      control: 'boolean',
    },
    readonly: {
      control: 'boolean',
    },
    maxlength: {
      control: 'number',
    },
    minlength: {
      control: 'number',
    },
    autocapitalize: {
      control: 'select',
      options: Object.values(AUTO_CAPITALIZE),
    },
    'auto-focus-on-mount': {
      control: 'boolean',
    },
    autocomplete: {
      control: 'text',
      options: Object.values(AUTO_COMPLETE),
    },
    dirname: {
      control: 'text',
    },
    pattern: {
      control: 'text',
    },
    list: {
      control: 'text',
    },
    size: {
      control: 'number',
    },
    'clear-aria-label': {
      control: 'text',
    },
    'data-aria-label': {
      control: 'text',
    },
    'popover-aria-label': {
      control: 'text',
    },
    ...hideControls([
      'prefix-text',
      'help-text',
      'help-text-type',
      'required',
      'validation-message',
      'validity',
      'willValidate',
      'trailing-button',
      'leading-icon',
      'inputChips',
    ]),
    ...classArgType,
    ...styleArgType,
  },
};

export default meta;

const filterCategories = [
  { label: 'Tropical', items: ['Mango', 'Pineapple', 'Kiwi', 'Banana'] },
  { label: 'Berries', items: ['Strawberry', 'Blueberry', 'Grapes'] },
  { label: 'Citrus', items: ['Orange'] },
  { label: 'Common', items: ['Apple', 'Watermelon'] },
];

const renderWithFilters = (args: Args) => {
  const searchValue: string = args.value ?? '';
  const selectedFilters: string[] = args.selectedFilters ?? [];

  const filteredItems = allItems.filter(item => {
    const matchesSearch = item.toLowerCase().includes(searchValue.toLowerCase());
    if (selectedFilters.length === 0) return matchesSearch;
    const matchesFilter = filterCategories
      .filter(cat => selectedFilters.includes(cat.label))
      .some(cat => cat.items.includes(item));
    return matchesSearch && matchesFilter;
  });

  return html`
    <mdc-searchpopover
      @input="${action('oninput')}"
      @change="${action('onchange')}"
      @focus="${action('onfocus')}"
      @blur="${action('onblur')}"
      @clear="${action('onclear')}"
      @chipRemove="${action('onChipRemove')}"
      label="${args.label}"
      placeholder="${args.placeholder}"
      name="${args.name}"
      value="${args.value}"
      ?disabled="${args.disabled}"
      id="${args.id}"
      data-aria-label="${ifDefined(args['data-aria-label'])}"
      clear-aria-label="${ifDefined(args['clear-aria-label'])}"
      class="${args.class}"
      style="${args.style}"
      ?readonly="${args.readonly}"
      ?display-popover="${args['display-popover']}"
      popover-aria-label="${ifDefined(args['popover-aria-label'])}"
    >
      ${filterCategories.map(cat => html`<mdc-chip slot="filters" label="${cat.label}"></mdc-chip>`)}
      <mdc-list> ${filteredItems.map(item => html`<mdc-listitem label="${item}"></mdc-listitem>`)} </mdc-list>
    </mdc-searchpopover>
  `;
};

export const Example: StoryObj = {
  args: {
    'display-popover': true,
    value: 'Banana',
    label: 'Fruits',
    placeholder: 'Placeholder',
    'popover-aria-label': 'Search results',
    disabled: false,
    'clear-aria-label': 'Clear',
  },
  parameters: {
    docs: {
      description: {
        story: html`<mdc-text tagname="span" style="margin-bottom: 0.5rem;">
            The Searchpopover combines the Searchfield and Popover component to a widget, setting the role of the
            Searchfield to "combobox" and the Popover to "dialog" for accessibility purposes.
            <br /><br />In the example below the Searchpopover component is created with a List passed into the slot
            from the consumer side.
            <br />
          </mdc-text>
          <mdc-banner
            variant="warning"
            label="When using the Searchpopover, make sure to control the filtering of content, opening &amp; closing of the popover (via the display-popover attribute), and selection of items from the popover on the consumer side."
          ></mdc-banner> `,
      },
    },
  },
};

export const WithFilters: StoryObj = {
  render: renderWithFilters,
  args: {
    'display-popover': true,
    value: '',
    label: 'Fruits',
    placeholder: 'Search fruits',
    'popover-aria-label': 'Search results',
    disabled: false,
    'clear-aria-label': 'Clear',
    selectedFilters: ['Tropical', 'Berries'],
  },
  parameters: {
    docs: {
      description: {
        story: html`<mdc-text tagname="span" style="margin-bottom: 0.5rem;">
          The Searchpopover supports filter chips via the <code>filters</code> slot. Chip components (e.g.
          <code>mdc-filterchip</code>) placed in this slot appear inside the search input area and can be used to apply
          category filters alongside the text search. <br /><br />In this example, filter chips narrow the list of
          fruits shown in the popover. The consumer is responsible for managing the selected state of each chip and
          updating the displayed results accordingly.
        </mdc-text>`,
      },
    },
  },
};

export const WithNestedMenuPopover: StoryObj = {
  args: {
    ...Example.args,
    placeholder: 'Search fruits',
  },
  render: args =>
    renderSearchPopover(
      args,
      html`
        <mdc-button id="search-results-actions-trigger" variant="secondary">More actions</mdc-button>
        <mdc-menupopover
          triggerID="search-results-actions-trigger"
          aria-label="Search result actions"
          @action="${action('onMenuAction')}"
          strategy="fixed"
        >
          <mdc-menuitem label="Add to favorites"></mdc-menuitem>
          <mdc-menuitem label="Copy link"></mdc-menuitem>
        </mdc-menupopover>
      `,
    ),
};
