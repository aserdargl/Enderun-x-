import { UI_COPY } from "../../domain/constants/uiCopy";
import { VECTOR_CANVAS_ZOOM } from "../constants/vectorExplorerConstants";
import type { VisualizationCameraBinding } from "../visualization/hooks/useVisualizationCamera";

interface VectorCanvasToolbarProps {
  readonly viewport: VisualizationCameraBinding;
}

/** Renders compact camera controls over a vector canvas. */
export function VectorCanvasToolbar({ viewport }: VectorCanvasToolbarProps) {
  return <div aria-label={UI_COPY.vectorViewportTools} className="vector-canvas-toolbar" role="toolbar"><button aria-label={UI_COPY.zoomOut} disabled={viewport.camera.zoom <= VECTOR_CANVAS_ZOOM.minimum} type="button" onClick={viewport.zoomOut}>−</button><output>{Math.round(viewport.camera.zoom * 100)}%</output><button aria-label={UI_COPY.zoomIn} disabled={viewport.camera.zoom >= VECTOR_CANVAS_ZOOM.maximum} type="button" onClick={viewport.zoomIn}>+</button><i /><button disabled={viewport.isCentered} type="button" onClick={viewport.center}>{UI_COPY.centerGraph}</button></div>;
}
