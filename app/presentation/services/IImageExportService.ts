import type { Result } from "../../shared/Result";

export interface IImageExportService {
  /** Downloads one rendered HTML element as an image file. */
  export(element: HTMLElement, fileName: string): Promise<Result<void>>;
}

