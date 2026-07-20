"use client";

import type { SimulationParameter } from "../../domain/entities/SimulationParameter";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { SimulationPreset } from "../constants/presets";

interface ParameterPanelProps {
  readonly parameters: SimulationParameter[];
  readonly presets: SimulationPreset[];
  readonly onChange: (id: string, value: number) => void;
  readonly onPresetSelect: (preset: SimulationPreset) => void;
}

/** Renders editable simulation parameters and presets. */
export function ParameterPanel(props: ParameterPanelProps) {
  return (
    <aside className="parameter-panel">
      <h2>{UI_COPY.parametersTitle}</h2>
      <div className="preset-row">{props.presets.map((preset) => renderPreset(props, preset))}</div>
      <div className="parameter-list">{props.parameters.map((parameter) => renderParameter(props, parameter))}</div>
    </aside>
  );
}

function renderPreset(props: ParameterPanelProps, preset: SimulationPreset) {
  return <button key={preset.label} type="button" onClick={() => props.onPresetSelect(preset)}>{preset.label}</button>;
}

function renderParameter(props: ParameterPanelProps, parameter: SimulationParameter) {
  return (
    <label className="parameter-control" key={parameter.id}>
      <span>{parameter.label}<b>{parameter.value.toFixed(2)} {parameter.unit}</b></span>
      <input type="range" min={parameter.min} max={parameter.max} step={parameter.step} value={parameter.value} onChange={(event) => props.onChange(parameter.id, Number(event.target.value))} />
    </label>
  );
}

