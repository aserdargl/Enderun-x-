"use client";

import { createPortal } from "react-dom";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { Vector3 } from "../../domain/entities/Vector3";
import type { VectorExplorerActions } from "../hooks/useVectorExplorerState";
import { useExternalWindow } from "../hooks/useExternalWindow";
import { VECTOR_NOTATION_TYPES } from "../models/VectorNotationType";
import { CoefficientInputGroup } from "./CoefficientInputGroup";
import { ExternalWindowHandle } from "./ExternalWindowHandle";
import { VectorColumnInput } from "./VectorColumnInput";
import { VectorCoordinateControl } from "./VectorCoordinateControl";
import { VectorEquationInput } from "./VectorEquationInput";
import { VectorNameEditor } from "./VectorNameEditor";

interface VectorDetachedInputWindowProps {
  readonly actions: VectorExplorerActions;
  readonly index: number;
}

/** Opens all synchronized representations of one vector in a dedicated window. */
export function VectorDetachedInputWindow({ actions, index }: VectorDetachedInputWindowProps) {
  const name = actions.state.vectorNames[index];
  const title = `${UI_COPY.vectorInputWindowTitle}: ${name}`;
  const panel = useExternalWindow(title, "vector-input", String(index));
  return <><ExternalWindowHandle label={`${UI_COPY.floatVectorInput}: ${name}`} onClick={panel.open} />{panel.isBlocked && <small className="external-window-error" role="alert">{UI_COPY.popupBlocked}</small>}{panel.container && createPortal(<VectorDetachedEditor actions={actions} index={index} />, panel.container)}</>;
}

function VectorDetachedEditor({ actions, index }: VectorDetachedInputWindowProps) {
  const state = actions.state;
  return <section className={`vector-detached-editor vector-${index}`}><header><div><small>{UI_COPY.vectorRepresentations}</small><h2><VectorNameEditor value={state.vectorNames[index]} onChange={(value) => actions.updateVectorName(index, value)} /></h2></div></header><div className="vector-representation-grid">{renderOrdered(actions, index)}{renderColumn(actions, index)}{renderParametric(actions, index)}</div><section className="vector-linear-combination-section"><h3>{UI_COPY.vectorLinearCombinationSection}</h3><CoefficientInputGroup values={state.coefficients} isEnabled={state.areCoefficientsEnabled} onChange={(coefficientIndex, value) => updateCoefficient(actions, coefficientIndex, value)} onEnabledChange={(value) => updateCoefficientMode(actions, value)} /></section></section>;
}

function renderOrdered(actions: VectorExplorerActions, index: number) {
  const state = actions.state;
  return <section className="vector-representation-card"><h3>{UI_COPY.vectorNotationTuple}</h3><VectorEquationInput dimension={state.dimension} notation={VECTOR_NOTATION_TYPES.orderedTuple} index={index} name={state.vectorNames[index]} parameterValue={state.parameterValue} value={state.equations[index]} onChange={(value) => updateOrdered(actions, index, value)} onNameChange={(value) => actions.updateVectorName(index, value)} /></section>;
}

function renderColumn(actions: VectorExplorerActions, index: number) {
  const state = actions.state;
  return <section className="vector-representation-card"><h3>{UI_COPY.vectorNotationColumn}</h3><VectorColumnInput dimension={state.dimension} index={index} name={state.vectorNames[index]} value={state.vectors[index]} onChange={(value) => updateColumn(actions, index, value)} onNameChange={(value) => actions.updateVectorName(index, value)} /></section>;
}

function renderParametric(actions: VectorExplorerActions, index: number) {
  const state = actions.state;
  return <section className="vector-representation-card"><h3>{UI_COPY.vectorNotationParametric}</h3><VectorCoordinateControl label={UI_COPY.vectorParameterValue} value={state.parameterValue} onChange={(value) => updateParameter(actions, value)} /><VectorEquationInput dimension={state.dimension} notation={VECTOR_NOTATION_TYPES.parametricVector} index={index} name={state.vectorNames[index]} parameterValue={state.parameterValue} value={state.parametricEquations[index]} onChange={(value) => updateParametric(actions, index, value)} onNameChange={(value) => actions.updateVectorName(index, value)} /></section>;
}

function updateOrdered(actions: VectorExplorerActions, index: number, value: string): void {
  actions.setNotation(VECTOR_NOTATION_TYPES.orderedTuple);
  actions.updateOrderedEquation(index, value);
}

function updateColumn(actions: VectorExplorerActions, index: number, value: Vector3): void {
  actions.setNotation(VECTOR_NOTATION_TYPES.columnVector);
  actions.updateVector(index, value);
}

function updateParametric(actions: VectorExplorerActions, index: number, value: string): void {
  actions.setNotation(VECTOR_NOTATION_TYPES.parametricVector);
  actions.updateParametricEquation(index, value);
}

function updateParameter(actions: VectorExplorerActions, value: number): void {
  actions.setNotation(VECTOR_NOTATION_TYPES.parametricVector);
  actions.setParameterValue(value);
}

function updateCoefficient(actions: VectorExplorerActions, index: number, value: number): void {
  actions.setNotation(VECTOR_NOTATION_TYPES.linearCombination);
  actions.updateCoefficient(index, value);
}

function updateCoefficientMode(actions: VectorExplorerActions, value: boolean): void {
  actions.setNotation(VECTOR_NOTATION_TYPES.linearCombination);
  actions.setCoefficientsEnabled(value);
}
