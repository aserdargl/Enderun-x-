import { HtmlToImageRenderer } from "./HtmlToImageRenderer";
import { ImageExportService } from "./ImageExportService";

export const imageExportService = new ImageExportService(new HtmlToImageRenderer());

