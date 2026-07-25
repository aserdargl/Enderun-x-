import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createServer } from "vite";

const VITE_TEST_SERVER_OPTIONS = {
  appType: "custom",
  configFile: false,
  server: { hmr: false, middlewareMode: true },
};

async function loadService() {
  const server = await createServer(VITE_TEST_SERVER_OPTIONS);
  const serviceModule = await server.ssrLoadModule("/app/domain/services/ForceMotionService.ts");
  return { service: new serviceModule.ForceMotionService(), close: () => server.close() };
}

const BODY = { position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 } };

test("Force and Motion module tests cannot start an HMR listener", () => {
  assert.equal(VITE_TEST_SERVER_OPTIONS.server.hmr, false);
});

test("mass controls acceleration and a second force changes direction", async () => {
  const runtime = await loadService();
  const configuration = { frictionCoefficient: 0.2, isFrictionEnabled: false, mass: 10 };
  const forces = [{ id: "force-1", vector: { x: 20, y: 0 } }, { id: "force-2", vector: { x: -20, y: 30 } }];
  const result = runtime.service.advance(BODY, forces, configuration, 0.5);
  const lighterResult = runtime.service.advance(BODY, forces, { ...configuration, mass: 5 }, 0.5);
  assert.equal(result.isSuccess, true);
  assert.deepEqual(result.value.velocity, { x: 0, y: 1.5 });
  assert.deepEqual(lighterResult.value.velocity, { x: 0, y: 3 });
  assert.deepEqual(Object.keys(result.value).sort(), ["position", "velocity"]);
  await runtime.close();
});

test("friction toggle removes both static and kinetic friction paths", async () => {
  const runtime = await loadService();
  const forces = [{ id: "force-1", vector: { x: 5, y: 0 } }];
  const enabled = runtime.service.analyze(BODY, forces, { frictionCoefficient: 0.2, isFrictionEnabled: true, mass: 10 });
  const disabled = runtime.service.analyze(BODY, forces, { frictionCoefficient: 0.2, isFrictionEnabled: false, mass: 10 });
  assert.deepEqual(enabled.value.netForce, { x: 0, y: 0 });
  assert.deepEqual(disabled.value.friction, { x: 0, y: 0 });
  assert.deepEqual(disabled.value.netForce, { x: 5, y: 0 });
  await runtime.close();
});

test("the object remains a whole translational body without rotational state", async () => {
  const runtime = await loadService();
  const configuration = { frictionCoefficient: 0, isFrictionEnabled: false, mass: 10 };
  const force = { id: "force-1", vector: { x: 20, y: 0 } };
  const analysis = runtime.service.analyze(BODY, [force], configuration);
  const advanced = runtime.service.advance(BODY, [force], configuration, 0.5);
  assert.deepEqual(Object.keys(analysis.value).sort(), ["acceleration", "appliedResultant", "friction", "netForce"]);
  assert.deepEqual(Object.keys(advanced.value).sort(), ["position", "velocity"]);
  await runtime.close();
});

test("manual values expand slider bounds without restoring fixed-range rejection", async () => {
  const server = await createServer(VITE_TEST_SERVER_OPTIONS);
  const rangeModule = await server.ssrLoadModule("/app/presentation/services/ExpandableSliderRangeService.ts");
  assert.deepEqual(rangeModule.calculateExpandableSliderRange(175.5, -80, 80, 1), { minimum: -80.5, maximum: 175.5 });
  assert.deepEqual(rangeModule.calculateExpandableSliderRange(0.1, 1, 100, 1), { minimum: 0.1, maximum: 100.1 });
  assert.deepEqual(rangeModule.calculateExpandableSliderRange(24, -80, 80, 1), { minimum: -80, maximum: 80 });
  await server.close();
});

test("vector mechanics exposes one centralized force-and-motion mode", async () => {
  const [lab, controls, canvas, hook, composition, numberControl, valueEditor] = await Promise.all([
    readFile(new URL("../app/presentation/components/VectorMechanicsLab.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/ForceMotionControls.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/ForceMotionCanvas.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/hooks/useForceMotionState.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/services/vectorMechanicsComposition.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/ForceMotionNumberControl.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/ExpandableNumberValueEditor.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(lab, /<ForceMotionLab[\s\S]*forceMotionMode/);
  assert.match(controls, /carObject[\s\S]*crateObject[\s\S]*frictionEnabled[\s\S]*addForce/);
  assert.match(canvas, /FORCE_APPLICATION_POINTS\.map[\s\S]*onApplicationPointChange/);
  assert.match(controls, /onForceColorChange/);
  assert.match(controls, /type="color"[\s\S]*onInput/);
  assert.match(controls, /backgroundColor: isActive \? force\.color/);
  assert.doesNotMatch(`${lab}\n${controls}\n${canvas}\n${hook}`, /headingDegrees|angularVelocity|torque|angularAcceleration|rotate\(/);
  assert.match(canvas, /friction-vector[\s\S]*resultant-vector/);
  assert.match(hook, /FORCE_MOTION_DEFAULT_STATE[\s\S]*service\.advance/);
  assert.match(composition, /forceMotionService = new ForceMotionService/);
  assert.match(numberControl, /calculateExpandableSliderRange[\s\S]*ExpandableNumberValueEditor/);
  assert.doesNotMatch(numberControl, /BoundedNumberEditor/);
  assert.match(valueEditor, /Number\.isFinite[\s\S]*props\.minimum/);
});

test("uses exactly four selectable side points and keeps their state out of the physics entity", async () => {
  const [constants, visualForce, appliedForce, canvas, hook] = await Promise.all([
    readFile(new URL("../app/presentation/constants/forceMotionConstants.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/models/ForceMotionVisualForce.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/domain/entities/AppliedForce.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/ForceMotionCanvas.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/hooks/useForceMotionState.ts", import.meta.url), "utf8"),
  ]);
  const points = constants.match(/id: FORCE_APPLICATION_POINT_IDS\.(top|right|bottom|left)/g) ?? [];
  assert.deepEqual(points.sort(), ["id: FORCE_APPLICATION_POINT_IDS.bottom", "id: FORCE_APPLICATION_POINT_IDS.left", "id: FORCE_APPLICATION_POINT_IDS.right", "id: FORCE_APPLICATION_POINT_IDS.top"]);
  assert.match(visualForce, /applicationPointId[\s\S]*color/);
  assert.doesNotMatch(appliedForce, /applicationPointId|color/);
  assert.match(canvas, /origin=\{getApplicationScreenPoint\(point, force\.applicationPointId/);
  assert.match(hook, /updateForceColor[\s\S]*updateApplicationPoint/);
});

test("Force and Motion keeps every vector and arrowhead delicate", async () => {
  const [canvas, constants, styles] = await Promise.all([
    readFile(new URL("../app/presentation/components/ForceMotionCanvas.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/constants/forceMotionConstants.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(canvas, /FORCE_MOTION_ARROW_MARKER[\s\S]*markerHeight=\{marker\.height\}/);
  assert.match(constants, /FORCE_MOTION_ARROW_MARKER[\s\S]*height: 4,[\s\S]*width: 4,/);
  assert.match(styles, /\.force-motion-vector line\s*{[^}]*stroke-width:\s*1\.8[^}]*vector-effect:\s*non-scaling-stroke/s);
  assert.match(styles, /\.resultant-vector line\s*{[^}]*stroke-width:\s*2\.2/s);
  assert.doesNotMatch(`${canvas}\n${styles}`, /markerHeight="7"|M0 0 L7 3\.5 L0 7Z|\.force-motion-vector line\s*{[^}]*stroke-width:\s*3\.5|\.active-force-vector|\.resultant-vector line\s*{[^}]*stroke-width:\s*5/s);
});
