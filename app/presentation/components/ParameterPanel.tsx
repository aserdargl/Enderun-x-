"use client";

import type { SimulationParameter } from "../../domain/entities/SimulationParameter";
import type { ParameterBoundary } from "../../domain/constants/parameterBoundaryConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { EquationId } from "../../domain/entities/EquationDefinition";
import type { SpringMechanics } from "../../domain/entities/SpringMechanics";
import type { SystemOrientation } from "../../domain/entities/SystemOrientation";
import type { Result } from "../../shared/Result";
import { getEquationParameterProfile } from "../constants/equationParameterProfiles";
import { getParameterGroups } from "../constants/parameterGroups";
import { EquationDerivedValues } from "./EquationDerivedValues";
import { ParameterControl } from "./ParameterControl";
import { SystemOrientationControl } from "./SystemOrientationControl";

interface ParameterPanelProps {
  readonly parameters: SimulationParameter[];
  readonly activeEquationId: EquationId;
  readonly onChange: (id: string, value: number) => void;
  readonly onBoundaryChange: (id: string, boundary: ParameterBoundary, value: number) => Result<void>;
  readonly mechanics: SpringMechanics;
  readonly orientation: SystemOrientation;
  readonly onOrientationChange: (orientation: SystemOrientation) => void;
}

/** Renders editable simulation parameters. */
export function ParameterPanel(props: ParameterPanelProps) {
  const profile = getEquationParameterProfile(props.activeEquationId, props.orientation);
  const parameters = props.parameters.filter((parameter) => isIncluded(parameter, profile.parameterIds, props.orientation));
  return (
    <aside className="parameter-panel">
      <div className="panel-title-row parameter-title-row"><h2>{UI_COPY.parametersTitle}</h2><SystemOrientationControl orientation={props.orientation} onChange={props.onOrientationChange} /></div>
      <div className="parameter-groups">{getParameterGroups().map((group) => renderGroup(props, parameters, group))}</div>
      {profile.derivedParameterIds.length > 0 && <EquationDerivedValues mechanics={props.mechanics} valueIds={profile.derivedParameterIds} />}
    </aside>
  );
}

function renderGroup(props: ParameterPanelProps, parameters: SimulationParameter[], group: ReturnType<typeof getParameterGroups>[number]) {
  const groupParameters = parameters.filter((parameter) => parameter.groupId === group.id);
  if (groupParameters.length === 0) return null;
  return <section className="parameter-group" key={group.id}><h3>{group.label}</h3><div className="parameter-list">{groupParameters.map((parameter) => renderParameter(parameter, props))}</div></section>;
}

function renderParameter(parameter: SimulationParameter, props: ParameterPanelProps) {
  return <ParameterControl key={parameter.id} parameter={parameter} onChange={props.onChange} onBoundaryChange={props.onBoundaryChange} />;
}

function isIncluded(parameter: SimulationParameter, ids: readonly string[], orientation: SystemOrientation): boolean {
  const matchesEquation = ids.includes(parameter.id);
  const matchesOrientation = !parameter.orientations || parameter.orientations.includes(orientation);
  return matchesEquation && matchesOrientation;
}
