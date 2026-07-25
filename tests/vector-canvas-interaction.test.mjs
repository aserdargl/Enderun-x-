import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const explorerPath = new URL("../app/presentation/components/VectorSpaceExplorer.tsx", import.meta.url);
const canvasPath = new URL("../app/presentation/components/VectorSpaceCanvas.tsx", import.meta.url);
const canvas3DPath = new URL("../app/presentation/components/VectorSpaceCanvas3D.tsx", import.meta.url);
const arrowDefinitionsPath = new URL("../app/presentation/components/VectorArrowDefinitions.tsx", import.meta.url);
const mechanicsCanvasPath = new URL("../app/presentation/components/VectorMechanicsCanvas.tsx", import.meta.url);
const mechanicsGridPath = new URL("../app/presentation/components/VectorMechanicsCoordinateGrid.tsx", import.meta.url);
const mechanicsGrid3DPath = new URL("../app/presentation/components/VectorMechanicsCoordinateGrid3D.tsx", import.meta.url);
const mechanicsConstantsPath = new URL("../app/presentation/constants/vectorMechanicsConstants.ts", import.meta.url);
const rotationHookPath = new URL("../app/presentation/visualization/hooks/useVisualizationRotation.ts", import.meta.url);
const projectionServicePath = new URL("../app/presentation/visualization/services/VisualizationProjectionService.ts", import.meta.url);
const uiCopyPath = new URL("../app/domain/constants/uiCopy.ts", import.meta.url);
const viewportHookPath = new URL("../app/presentation/visualization/hooks/useVisualizationCamera.ts", import.meta.url);
const surfacePath = new URL("../app/presentation/visualization/components/VisualizationSurface.tsx", import.meta.url);
const toolbarPath = new URL("../app/presentation/components/VectorCanvasToolbar.tsx", import.meta.url);
const stylesPath = new URL("../app/globals.css", import.meta.url);

test("both vector canvases keep the mathematical origin fixed while zooming", async () => {
  const [explorer, canvas, canvas3D, viewportHook, toolbar, styles] = await Promise.all([readFile(explorerPath, "utf8"), readFile(canvasPath, "utf8"), readFile(canvas3DPath, "utf8"), readFile(viewportHookPath, "utf8"), readFile(toolbarPath, "utf8"), readFile(stylesPath, "utf8")]);
  assert.match(canvas, /id=\{VECTOR_CANVAS_IDS\.twoDimensional\}/);
  assert.match(canvas3D, /id=\{VECTOR_CANVAS_IDS\.threeDimensional\}/);
  assert.doesNotMatch(canvas, /onWheel=/);
  assert.match(viewportHook, /addEventListener\("wheel", handlers\.wheel, \{ passive: false \}\)/);
  assert.match(viewportHook, /visualizationViewportService\.zoomCamera/);
  assert.doesNotMatch(viewportHook, /zoomAtPoint|getCanvasPoint|ratio = zoom \/ camera\.zoom/);
  assert.match(viewportHook, /event\.button === 1.*event\.shiftKey/s);
  assert.match(canvas, /vector-grid-label/);
  assert.match(explorer, /<VectorCanvasToolbar viewport=\{canvasViewport\}/);
  assert.match(toolbar, /viewport\.zoomIn/);
  assert.match(toolbar, /viewport\.center/);
  assert.match(styles, /\.vector-space-canvas\s*\{[^}]*border:\s*1px solid/s);
});

test("vector canvases use refined shared arrows and prevent native selection", async () => {
  const [explorer, canvas, canvas3D, definitions, surface, styles] = await Promise.all([readFile(explorerPath, "utf8"), readFile(canvasPath, "utf8"), readFile(canvas3DPath, "utf8"), readFile(arrowDefinitionsPath, "utf8"), readFile(surfacePath, "utf8"), readFile(stylesPath, "utf8")]);
  assert.match(canvas, /<VectorArrowDefinitions[^>]*idPrefix="arrow-"/);
  assert.match(canvas3D, /<VectorArrowDefinitions[^>]*idPrefix="arrow-3d-"/);
  assert.doesNotMatch(canvas, /function ArrowDefinitions/);
  assert.doesNotMatch(canvas3D, /function ArrowDefinitions/);
  assert.match(definitions, /VECTOR_ARROW_MARKER/);
  assert.match(explorer, /<VisualizationSurface className="vector-canvas-panel"/);
  assert.match(surface, /data-graph-surface="true"/);
  assert.match(styles, /\[data-graph-surface="true"\]\s*{[^}]*-webkit-user-select:\s*none[^}]*user-select:\s*none/s);
  assert.doesNotMatch(styles, /\.vector-space-canvas\s*{[^}]*user-select/s);
  assert.match(styles, /\.vector-arrow line\s*\{[^}]*stroke-linecap:\s*round[^}]*stroke-width:\s*2\.5/s);
  assert.match(styles, /\.vector-scaled-arrow line\s*\{[^}]*stroke-width:\s*2\.5/s);
});

test("3D canvas never stacks its reference grid over the span wireframe", async () => {
  const canvas3D = await readFile(canvas3DPath, "utf8");
  assert.match(canvas3D, /renderSpanWireframe\(props\.spanWireframe[\s\S]*renderReferenceGrid\(props\.spanWireframe/);
  assert.match(canvas3D, /function renderReferenceGrid\([\s\S]*if \(wireframe\.lines\.length > 0\) return null/);
  assert.doesNotMatch(canvas3D, /renderSpanWireframe\([^)]*\)\}\{renderGrid\(/);
});

test("physics vectors reuse the mathematical canvas language without restoring old plot layers", async () => {
  const [canvas, grid, grid3D, constants, styles, copy] = await Promise.all([readFile(mechanicsCanvasPath, "utf8"), readFile(mechanicsGridPath, "utf8"), readFile(mechanicsGrid3DPath, "utf8"), readFile(mechanicsConstantsPath, "utf8"), readFile(stylesPath, "utf8"), readFile(uiCopyPath, "utf8")]);
  assert.match(canvas, /props\.dimension === 3 \? <VectorMechanicsCoordinateGrid3D[\s\S]*: <VectorMechanicsCoordinateGrid/);
  assert.match(canvas, /vector-space-canvas-3d/);
  assert.match(canvas, /VECTOR_ARROW_MARKER/);
  assert.match(canvas, /VECTOR_MECHANICS_MARKER_IDS\.forces/);
  assert.match(canvas, /isLeft = end\.x < center[\s\S]*textAnchor=\{isLeft \? "end" : "start"\}/);
  assert.match(grid, /vector-grid-line[\s\S]*vector-grid-label[\s\S]*vector-axis/);
  assert.match(grid3D, /renderGrid[\s\S]*renderAxes[\s\S]*visualizationProjectionService\.project/);
  assert.match(styles, /\.applied-force line\s*{[^}]*stroke-linecap:\s*round[^}]*stroke-width:\s*2\.5/s);
  assert.doesNotMatch(`${grid}\n${grid3D}\n${constants}\n${styles}\n${copy}`, /force-engineering-plot|force-plot-background|force-grid-minor|force-grid-major|forceGraphScale|forceGraphMajorDivision|minorValues|minorDivisions|depthXRatio|depthYRatio/);
  assert.doesNotMatch(`${canvas}\n${constants}\n${styles}\n${copy}`, /MotionPreview|previewRatio|force-motion-preview|force-preview-body|vector-mechanics-preview|--preview-[xy]|schematic motion|şematik hareket/i);
});

test("mathematics and physics share one real rotatable 3D projection path", async () => {
  const [mathCanvas, physicsCanvas, rotationHook, projection] = await Promise.all([readFile(canvas3DPath, "utf8"), readFile(mechanicsCanvasPath, "utf8"), readFile(rotationHookPath, "utf8"), readFile(projectionServicePath, "utf8")]);
  assert.match(mathCanvas, /useVisualizationRotation[\s\S]*visualizationProjectionService\.project/);
  assert.match(physicsCanvas, /useVisualizationRotation[\s\S]*visualizationProjectionService\.project/);
  assert.match(mathCanvas, /<VectorRotationSurface size=\{VECTOR_CANVAS\.size\}/);
  assert.match(physicsCanvas, /<VectorRotationSurface size=\{canvas\.size\}/);
  assert.match(rotationHook, /onPointerMove[\s\S]*clampPitch/);
  assert.match(rotationHook, /setPointerCapture/);
  assert.match(projection, /Math\.cos\(yaw\)[\s\S]*Math\.sin\(pitch\)[\s\S]*viewport\.originY/);
});
