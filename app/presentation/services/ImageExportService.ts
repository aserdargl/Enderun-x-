import { success, type Result } from "../../shared/Result";
import { IMAGE_EXPORT } from "../constants/imageExportConstants";
import type { IImageExportService } from "./IImageExportService";
import type { IImageRenderer } from "./IImageRenderer";

export class ImageExportService implements IImageExportService {
  public constructor(private readonly renderer: IImageRenderer) {}

  /** Downloads one rendered HTML element as a PNG file. */
  public async export(element: HTMLElement, fileName: string): Promise<Result<void>> {
    const rendered = await this.renderer.render(element);
    if (!rendered.isSuccess) return rendered;
    download(element.ownerDocument, rendered.value, this.getFileName(fileName));
    return success(undefined);
  }

  private getFileName(fileName: string): string {
    return fileName.endsWith(IMAGE_EXPORT.extension) ? fileName : `${fileName}${IMAGE_EXPORT.extension}`;
  }
}

function download(document: Document, dataUrl: string, fileName: string): void {
  const link = document.createElement("a");
  link.download = fileName;
  link.href = dataUrl;
  link.click();
}

