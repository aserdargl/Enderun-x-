export const SYSTEM_ORIENTATIONS = {
  horizontal: "horizontal",
  vertical: "vertical",
} as const;

export type SystemOrientation = (typeof SYSTEM_ORIENTATIONS)[keyof typeof SYSTEM_ORIENTATIONS];

