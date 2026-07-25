import { UI_COPY } from "../../domain/constants/uiCopy";

export const PARAMETER_GROUP_IDS = {
  spring: "spring",
  mass: "mass",
  advancedSpring: "advanced-spring",
  motionAndResistance: "motion-and-resistance",
} as const;

/** Returns parameter group labels in display order. */
export function getParameterGroups() {
  return [
    { id: PARAMETER_GROUP_IDS.spring, label: UI_COPY.springParameters },
    { id: PARAMETER_GROUP_IDS.mass, label: UI_COPY.mass },
    { id: PARAMETER_GROUP_IDS.advancedSpring, label: UI_COPY.springProperties },
    { id: PARAMETER_GROUP_IDS.motionAndResistance, label: UI_COPY.motionAndResistanceParameters },
  ] as const;
}
