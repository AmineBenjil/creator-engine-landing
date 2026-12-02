/* ui-spec §7: one curve for everything, a few durations (seconds, for motion/react). */
export const EASE = [0.22, 1, 0.36, 1] as const;

export const DUR = {
  hover: 0.2,
  icon: 0.3,
  menuOpen: 0.32,
  menuClose: 0.2,
  alert: 0.2,
  crossfade: 0.45,
  stepOut: 0.2,
  stepIn: 0.35,
  thread: 0.7,
  threadConfirmed: 0.9,
  reveal: 0.8,
  lightboxBackdrop: 0.25,
  lightboxDialog: 0.4,
  lightboxClose: 0.2,
} as const;

export const STAGGER = { tight: 0.08, sequence: 0.12 } as const;
