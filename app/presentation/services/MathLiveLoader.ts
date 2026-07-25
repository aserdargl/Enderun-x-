import { MATHLIVE_FONTS_DIRECTORY } from "../constants/mathLiveConstants";

/** Loads MathLive in the active browser realm and configures its shared assets. */
export async function loadMathLive(): Promise<void> {
  const { MathfieldElement } = await import("mathlive");
  MathfieldElement.fontsDirectory = MATHLIVE_FONTS_DIRECTORY;
}

