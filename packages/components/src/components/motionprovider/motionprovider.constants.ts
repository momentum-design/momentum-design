import utils from '../../utils/tag-name';

import type { MotionMode } from './motionprovider.types';

const TAG_NAME = utils.constructTagName('motionprovider');

const MOTION_SCOPE_CLASSES = ['mds-motion', 'mds-animation'] as const;

const DEFAULTS = {
  MOTION: 'off',
} as const satisfies { MOTION: MotionMode };

const VALID_MOTION_VALUES = ['off', 'full', 'system'] as const satisfies readonly MotionMode[];

export { DEFAULTS, MOTION_SCOPE_CLASSES, TAG_NAME, VALID_MOTION_VALUES };
