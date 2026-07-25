import type { Result } from "../../shared/Result";

export interface IImageRenderer {
  /** Converts one rendered HTML element into a PNG data URL. */
  render(element: HTMLElement): Promise<Result<string>>;
}

