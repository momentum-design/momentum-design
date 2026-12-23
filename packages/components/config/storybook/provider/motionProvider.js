import { html } from 'lit';

import '@momentum-design/tokens/dist/css/motion/complete.css';
import '@momentum-design/tokens/dist/css/motion/animation.css';
import '../../../src/components/motionprovider';
import { DEFAULTS, VALID_MOTION_VALUES } from '../../../src/components/motionprovider/motionprovider.constants';

/**
 * Wraps every story in `mdc-motionprovider` with the motion mode from the "Motion" toolbar.
 * It is applied outside the theme provider so dialogs hoisted to the fluid canvas stay inside it.
 */
export const withMotionProvider = (story, context) => {
  const motion = VALID_MOTION_VALUES.includes(context.globals.motion) ? context.globals.motion : DEFAULTS.MOTION;

  return html`<mdc-motionprovider id="motion-provider" motion="${motion}">${story()}</mdc-motionprovider>`;
};
