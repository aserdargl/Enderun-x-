import { useState } from "react";
import type { IImageExportService } from "../services/IImageExportService";

interface ImageExportState {
  readonly error: string | null;
  readonly isExporting: boolean;
  readonly exportImage: () => Promise<void>;
}

/** Coordinates image export state for a rendered visual target. */
export function useImageExport(service: IImageExportService, targetId: string, fileName: string): ImageExportState {
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const exportImage = async () => {
    const target = document.getElementById(targetId);
    if (!target || isExporting) return;
    setError(null);
    setIsExporting(true);
    await waitForLayout();
    const result = await service.export(target, fileName);
    setError(result.isSuccess ? null : result.error);
    setIsExporting(false);
  };
  return { error, isExporting, exportImage };
}

function waitForLayout(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}
