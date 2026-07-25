export interface ExpandableSliderRange {
  readonly maximum: number;
  readonly minimum: number;
}

/** Expands default slider bounds so a manually entered value remains representable. */
export function calculateExpandableSliderRange(value: number, minimum: number, maximum: number, step: number): ExpandableSliderRange {
  if (value > maximum) return expandMaximum(value, minimum, step);
  if (value < minimum) return expandMinimum(value, maximum, step);
  return { minimum, maximum };
}

function expandMaximum(value: number, minimum: number, step: number): ExpandableSliderRange {
  const steps = Math.ceil((value - minimum) / step);
  return { minimum: value - steps * step, maximum: value };
}

function expandMinimum(value: number, maximum: number, step: number): ExpandableSliderRange {
  const steps = Math.ceil((maximum - value) / step);
  return { minimum: value, maximum: value + steps * step };
}
