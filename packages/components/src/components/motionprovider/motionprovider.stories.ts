import type { Meta, StoryObj, Args, StoryContext } from '@storybook/web-components';
import { action } from 'storybook/actions';
import { html } from 'lit';
import { createRef, ref } from 'lit/directives/ref.js';

import '.';
import '@momentum-design/tokens/dist/css/motion/complete.css';
import '@momentum-design/tokens/dist/css/motion/animation.css';
import './motionprovider.stories.styles.css';
import '../accordionbutton';
import '../badge';
import '../banner';
import '../button';
import '../calendar';
import '../cardcheckbox';
import '../checkbox';
import '../dialog';
import '../divider';
import '../filterchip';
import '../input';
import '../menuitem';
import '../menupopover';
import '../menusection';
import '../navmenuitem';
import '../progressbar';
import '../radio';
import '../radiogroup';
import '../sidenavigation';
import '../stepperconnector';
import '../stepperitem';
import '../tab';
import '../tablist';
import '../toast';
import '../toggle';
import { ROLE } from '../../utils/roles';

import { VALID_MOTION_VALUES } from './motionprovider.constants';

const MENU_TRIGGER_ID = 'motion-demo-menu-trigger';
const DIALOG_TRIGGER_ID = 'motion-demo-dialog-trigger';
const DIALOG_ID = 'motion-demo-dialog';

const render = (args: Args, context: StoryContext) => {
  // Without a motion arg, the story follows the Motion toolbar.
  const motion = args.motion ?? context.globals.motion;
  const dialog = createRef<HTMLElement>();
  const progress = createRef<HTMLElement>();
  const step = createRef<HTMLElement>();
  const connector = createRef<HTMLElement>();
  const banner = createRef<HTMLElement & { visible: boolean }>();
  const badge = createRef<HTMLElement & { visible: boolean; counter: number }>();
  const toastContainer = createRef<HTMLElement>();
  const openDialog = () => dialog.value!.setAttribute('visible', '');
  const closeDialog = () => dialog.value!.removeAttribute('visible');

  return html`
    <div class="motionDemo" role="${ROLE.MAIN}">
      <h1>Motion Provider Demo</h1>
      <mdc-motionprovider motion="${motion}">
        <div class="motionDemoSections">
          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Reference component motion</h2>
            <p class="motionDemoSectionHint">
              These are the real components, using CSS-only, token-backed effects from the motion-updates branch.
              Compare off, full, and system with the Motion toolbar, or with the motion control, which takes precedence.
              This stylesheet contains layout only.
            </p>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Accordion</h2>
            <p class="motionDemoSectionHint">Expand and collapse the panel.</p>
            <mdc-accordionbutton header-text="Accordion panel" prefix-icon="info-circle-bold">
              <h3>This is a heading for this accordion component.</h3>
              <p>This is a paragraph for this accordion component.</p>
            </mdc-accordionbutton>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Button</h2>
            <p class="motionDemoSectionHint">Hover or focus the buttons.</p>
            <div class="motionDemoRow">
              <mdc-button color="positive" prefix-icon="plus-bold">Primary</mdc-button>
              <mdc-button variant="secondary" color="negative" prefix-icon="settings-bold">Secondary</mdc-button>
              <mdc-button variant="tertiary" color="accent" prefix-icon="settings-bold">Tertiary</mdc-button>
            </div>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Calendar</h2>
            <p class="motionDemoSectionHint">
              Hover days, adjust the range, and change months. The incoming month fades in; the outgoing month is
              replaced immediately.
            </p>
            <mdc-calendar
              class="motionDemoCalendar"
              selection-mode="range"
              value="2025-07-10"
              end-value="2025-07-20"
              locale="en-US"
              show-today-button
              locale-today-label="Today"
              locale-prev-month-label="Go to previous month"
              locale-next-month-label="Go to next month"
            ></mdc-calendar>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Card checkbox</h2>
            <p class="motionDemoSectionHint">Click the cards to change their selection state.</p>
            <div class="motionDemoRow">
              <mdc-cardcheckbox
                class="motionDemoCard"
                card-title="Check indicator"
                subtitle='selection-type="check"'
                icon-name="placeholder-bold"
                selection-type="check"
              ></mdc-cardcheckbox>
              <mdc-cardcheckbox
                class="motionDemoCard"
                card-title="Check indicator"
                subtitle='selection-type="check"'
                icon-name="placeholder-bold"
                selection-type="check"
              ></mdc-cardcheckbox>
            </div>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Dialog</h2>
            <p class="motionDemoSectionHint">Open and close the dialog.</p>
            <mdc-button id="${DIALOG_TRIGGER_ID}" variant="secondary" @click="${openDialog}">Open dialog</mdc-button>
            <mdc-dialog
              ${ref(dialog)}
              id="${DIALOG_ID}"
              triggerID="${DIALOG_TRIGGER_ID}"
              header-text="Motion demo"
              description-text="Dialog content inside the motion provider."
              size="medium"
              @close="${closeDialog}"
            >
              <div slot="dialog-body">
                <p>Use the motion control to compare how the dialog appears and disappears.</p>
              </div>
              <mdc-button slot="footer-button-primary" @click="${closeDialog}">Done</mdc-button>
            </mdc-dialog>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Filter chip</h2>
            <p class="motionDemoSectionHint">Click the chips to toggle their selected state.</p>
            <div class="motionDemoRow">
              <mdc-filterchip label="In stock"></mdc-filterchip>
              <mdc-filterchip label="On sale"></mdc-filterchip>
              <mdc-filterchip label="Free shipping"></mdc-filterchip>
            </div>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Input</h2>
            <p class="motionDemoSectionHint">Hover and focus the field.</p>
            <mdc-input
              class="motionDemoInput"
              label="Project name"
              placeholder="Enter a project name"
              help-text="Used across your workspace."
            ></mdc-input>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Menu popover</h2>
            <p class="motionDemoSectionHint">Open and close the menu.</p>
            <mdc-button id="${MENU_TRIGGER_ID}" variant="secondary">Open menu</mdc-button>
            <mdc-menupopover
              triggerID="${MENU_TRIGGER_ID}"
              placement="bottom-start"
              disable-flip
              aria-label="Demo menu"
            >
              <mdc-menuitem label="New"></mdc-menuitem>
              <mdc-menuitem label="Open"></mdc-menuitem>
              <mdc-divider></mdc-divider>
              <mdc-menuitem label="Save"></mdc-menuitem>
            </mdc-menupopover>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Selection controls</h2>
            <p class="motionDemoSectionHint">Change selection, and compare the disabled and read-only controls.</p>
            <div class="motionDemoRow">
              <mdc-checkbox label="Checkbox"></mdc-checkbox>
              <mdc-checkbox label="Disabled checkbox" disabled></mdc-checkbox>
              <mdc-toggle label="Toggle"></mdc-toggle>
              <mdc-toggle label="Compact toggle" size="compact"></mdc-toggle>
              <mdc-toggle label="Read-only toggle" checked readonly></mdc-toggle>
            </div>
            <mdc-radiogroup label="Radio selection" name="motion-demo-radio">
              <mdc-radio label="First option" value="first" checked></mdc-radio>
              <mdc-radio label="Second option" value="second"></mdc-radio>
            </mdc-radiogroup>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Side navigation</h2>
            <p class="motionDemoSectionHint">Use the grabber to change width, then select a navigation item.</p>
            <div class="motionDemoNavigation">
              <mdc-sidenavigation expanded grabber-btn-aria-label="Toggle navigation" footer-text="Motion demo">
                <mdc-menusection slot="scrollable-menubar">
                  <mdc-navmenuitem
                    nav-id="motion-calls"
                    label="Calls"
                    icon-name="audio-call-bold"
                    active
                  ></mdc-navmenuitem>
                  <mdc-navmenuitem nav-id="motion-messages" label="Messages" icon-name="chat-bold"></mdc-navmenuitem>
                  <mdc-navmenuitem
                    nav-id="motion-settings"
                    label="Settings"
                    icon-name="settings-bold"
                  ></mdc-navmenuitem>
                </mdc-menusection>
              </mdc-sidenavigation>
            </div>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Progress</h2>
            <p class="motionDemoSectionHint">Change the value to exercise the reference width transition.</p>
            <mdc-progressbar
              ${ref(progress)}
              value="25"
              label="Progress"
              data-aria-label="Demo progress"
            ></mdc-progressbar>
            <mdc-button
              variant="secondary"
              @click="${() =>
                progress.value!.setAttribute('value', progress.value!.getAttribute('value') === '25' ? '75' : '25')}"
              >Change progress</mdc-button
            >
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Stepper status</h2>
            <p class="motionDemoSectionHint">Change completion to grow the new status icon and exercise the status and connector colors.</p>
            <div class="motionDemoRow">
              <mdc-stepperitem ${ref(step)} status="current" label="Details" step-number="1"></mdc-stepperitem>
              <mdc-stepperconnector
                ${ref(connector)}
                class="motionDemoConnector"
                status="incomplete"
              ></mdc-stepperconnector>
              <mdc-stepperitem status="not-started" label="Review" step-number="2"></mdc-stepperitem>
            </div>
            <mdc-button
              variant="secondary"
              @click="${() => {
                const completed = step.value!.getAttribute('status') !== 'completed';
                step.value!.setAttribute('status', completed ? 'completed' : 'current');
                connector.value!.setAttribute('status', completed ? 'complete' : 'incomplete');
              }}"
              >Change step status</mdc-button
            >
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Badge and banner</h2>
            <p class="motionDemoSectionHint">
              Toggle visibility to run the entrance and exit. Increment the counter to grow the new badge content.
            </p>
            <div class="motionDemoRow">
              <mdc-button
                variant="secondary"
                @click="${() => {
                  banner.value!.visible = !banner.value!.visible;
                }}"
                >Toggle banner</mdc-button
              >
              <mdc-button
                variant="secondary"
                @click="${() => {
                  badge.value!.visible = !badge.value!.visible;
                }}"
                >Toggle badge</mdc-button
              >
              <mdc-button
                variant="secondary"
                @click="${() => {
                  badge.value!.counter += 1;
                }}"
                >Increment badge</mdc-button
              >
            </div>
            <mdc-banner ${ref(banner)} variant="success" label="Changes saved"></mdc-banner>
            <mdc-badge ${ref(badge)} type="counter" counter="3"></mdc-badge>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Toast details</h2>
            <p class="motionDemoSectionHint">Show and hide details to exercise the reference expand/collapse tokens.</p>
            <mdc-button
              variant="secondary"
              @click="${() => {
                toastContainer.value!.hidden = false;
              }}"
              >Show toast</mdc-button
            >
            <div ${ref(toastContainer)}>
              <mdc-toast
                header-text="Saved changes"
                show-more-text="Show details"
                show-less-text="Hide details"
                close-button-aria-label="Close toast"
                @close="${() => {
                  toastContainer.value!.hidden = true;
                }}"
              >
                <p slot="toast-body-normal">Your changes have been saved.</p>
                <p slot="toast-body-detailed">Additional information appears in this expandable region.</p>
              </mdc-toast>
            </div>
          </section>

          <section class="motionDemoSection">
            <h2 class="motionDemoSectionTitle">Tab list</h2>
            <p class="motionDemoSectionHint">Switch between the tabs of both variants.</p>
            <mdc-tablist active-tab-id="calls-tab" data-aria-label="Pill tabs" @change="${action('onchange')}">
              <mdc-tab text="Calls" tab-id="calls-tab" icon-name="audio-call-bold"></mdc-tab>
              <mdc-tab text="Messages" tab-id="messages-tab" icon-name="chat-bold"></mdc-tab>
              <mdc-tab text="Settings" tab-id="settings-tab" icon-name="settings-bold"></mdc-tab>
            </mdc-tablist>
            <mdc-tablist active-tab-id="line-calls-tab" data-aria-label="Line tabs" @change="${action('onchange')}">
              <mdc-tab text="Calls" tab-id="line-calls-tab" icon-name="audio-call-bold" variant="line"></mdc-tab>
              <mdc-tab text="Messages" tab-id="line-messages-tab" icon-name="chat-bold" variant="line"></mdc-tab>
              <mdc-tab text="Settings" tab-id="line-settings-tab" icon-name="settings-bold" variant="line"></mdc-tab>
            </mdc-tablist>
          </section>
        </div>
      </mdc-motionprovider>
    </div>
  `;
};

const meta: Meta = {
  title: 'Providers/Motion Provider',
  tags: ['autodocs'],
  component: 'mdc-motionprovider',
  render,
  argTypes: {
    motion: {
      control: 'select',
      options: VALID_MOTION_VALUES,
    },
  },
};

export default meta;

export const Example: StoryObj = {};

export const FullMotion: StoryObj = {
  args: {
    motion: 'full',
  },
};

export const SystemMotion: StoryObj = {
  args: {
    motion: 'system',
  },
};
