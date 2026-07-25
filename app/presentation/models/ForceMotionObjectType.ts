export const FORCE_MOTION_OBJECT_TYPES = {
  car: "car",
  crate: "crate",
} as const;

export type ForceMotionObjectType = typeof FORCE_MOTION_OBJECT_TYPES[keyof typeof FORCE_MOTION_OBJECT_TYPES];

