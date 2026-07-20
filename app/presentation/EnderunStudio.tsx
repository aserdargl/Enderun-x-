"use client";

import { useMemo, useState } from "react";
import { createSimulationUseCase } from "../application/createSimulationUseCase";
import type { SpringMassState } from "../domain/entities/SpringMassState";
import { AppHeader } from "./components/AppHeader";
import { EquationPanel } from "./components/EquationPanel";
import { MotionViewport } from "./components/MotionViewport";
import { ParameterPanel } from "./components/ParameterPanel";
import { ResponseGraph } from "./components/ResponseGraph";
import { RoadmapPanel } from "./components/RoadmapPanel";
import { DEFAULT_PARAMETERS } from "./constants/parameterDefinitions";
import { SIMULATION_PRESETS, type SimulationPreset } from "./constants/presets";
import { GraphPathService } from "./services/GraphPathService";
import { SpringLayoutService } from "./services/SpringLayoutService";

const simulationUseCase = createSimulationUseCase();
const graphPathService = new GraphPathService();
const springLayoutService = new SpringLayoutService();

/** Renders the Enderun interactive simulation studio. */
export function EnderunStudio() {
  const [parameters, setParameters] = useState(DEFAULT_PARAMETERS);
  const state = useMemo(() => createState(parameters), [parameters]);
  const samples = useMemo(() => getSamples(state), [state]);
  const frameIndex = Math.floor(samples.length * 0.34);
  const massLeft = springLayoutService.getMassLeft(samples, frameIndex);
  const springWidth = springLayoutService.getSpringWidth(massLeft);
  return renderStudio(parameters, samples, massLeft, springWidth, setParameters);
}

function renderStudio(parameters: typeof DEFAULT_PARAMETERS, samples: ReturnType<typeof getSamples>, massLeft: number, springWidth: number, setParameters: (value: typeof DEFAULT_PARAMETERS) => void) {
  return (
    <main className="app-shell">
      <AppHeader />
      <EquationPanel />
      <div className="workspace-grid">
        <ParameterPanel parameters={parameters} presets={SIMULATION_PRESETS} onChange={(id, value) => setParameters(updateParameter(parameters, id, value))} onPresetSelect={(preset) => setParameters(applyPreset(parameters, preset))} />
        <div className="visual-stack">
          <MotionViewport massLeft={massLeft} springWidth={springWidth} />
          <ResponseGraph path={graphPathService.createPath(samples)} />
          <RoadmapPanel />
        </div>
      </div>
    </main>
  );
}

function createState(parameters: typeof DEFAULT_PARAMETERS): SpringMassState {
  return Object.fromEntries(parameters.map((parameter) => [parameter.id, parameter.value])) as unknown as SpringMassState;
}

function getSamples(state: SpringMassState) {
  const result = simulationUseCase.execute(state);
  return result.isSuccess ? result.value : [];
}

function updateParameter(parameters: typeof DEFAULT_PARAMETERS, id: string, value: number) {
  return parameters.map((parameter) => parameter.id === id ? { ...parameter, value } : parameter);
}

function applyPreset(parameters: typeof DEFAULT_PARAMETERS, preset: SimulationPreset) {
  return parameters.map((parameter) => ({ ...parameter, value: preset.state[parameter.id as keyof SpringMassState] }));
}

