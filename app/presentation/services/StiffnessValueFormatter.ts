import { STIFFNESS_DECIMAL_PLACES, STIFFNESS_UNIT } from "../constants/mechanicsDisplayConstants";

/** Formats spring stiffness consistently across the interface. */
export function formatStiffnessNPerM(value: number): string {
  return `${value.toFixed(STIFFNESS_DECIMAL_PLACES)} ${STIFFNESS_UNIT}`;
}

