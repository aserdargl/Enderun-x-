import { IMAGE_EXPORT_TARGET_IDS } from "../constants/imageExportConstants";
import { calculusDependencies } from "../services/calculusComposition";
import { CalculusLab } from "./CalculusLab";

/** Connects the lazily loaded Calculus laboratory to its composition root. */
export function CalculusWorkspace() {
  return <CalculusLab detector={calculusDependencies.variableDetector} exportTargetId={IMAGE_EXPORT_TARGET_IDS.simulation} service={calculusDependencies.service} />;
}

