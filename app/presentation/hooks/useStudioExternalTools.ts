import { UI_COPY } from "../../domain/constants/uiCopy";
import { EXTERNAL_WINDOW_VARIANTS } from "../constants/externalWindowConstants";
import { getSimulationImageFileName, IMAGE_EXPORT_TARGET_IDS } from "../constants/imageExportConstants";
import type { SimulationTopicId } from "../constants/simulationCatalogIds";
import { imageExportService } from "../services/imageExportComposition";
import { useExternalWindow } from "./useExternalWindow";
import { useImageExport } from "./useImageExport";

/** Owns detachable windows and image export state. */
export function useStudioExternalTools(activeSimulationId: SimulationTopicId) {
  const imageExport = useImageExport(imageExportService, IMAGE_EXPORT_TARGET_IDS.simulation, getSimulationImageFileName(activeSimulationId));
  const equationWindow = useExternalWindow(UI_COPY.equations, EXTERNAL_WINDOW_VARIANTS.equations);
  const symbolWindow = useExternalWindow(UI_COPY.equationSymbolWindowTitle, EXTERNAL_WINDOW_VARIANTS.equationSymbols);
  return { ...imageExport, equationWindow, symbolWindow };
}

