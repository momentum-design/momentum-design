/**
 * Defines how motion is applied to the subtree of the provider.
 * - 'off': Motion is disabled.
 * - 'full': Motion is enabled regardless of the operating system preference.
 * - 'system': Follow the operating system `prefers-reduced-motion` preference.
 */
type MotionMode = 'off' | 'full' | 'system';

export type { MotionMode };
