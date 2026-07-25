import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorExplorerActions } from "../hooks/useVectorExplorerState";
import { VECTOR_NOTATION_TYPES } from "../models/VectorNotationType";
import { CoefficientInputGroup } from "./CoefficientInputGroup";
import { VectorColumnInput } from "./VectorColumnInput";
import { VectorCoordinateControl } from "./VectorCoordinateControl";
import { VectorCountStepper } from "./VectorCountStepper";
import { VectorDimensionToggle } from "./VectorDimensionToggle";
import { VectorEquationInput } from "./VectorEquationInput";
import { VectorInputGroup } from "./VectorInputGroup";
import { VectorInputShell } from "./VectorInputShell";
import { VectorNotationSelector } from "./VectorNotationSelector";

interface VectorExplorerParametersProps {
  readonly actions: VectorExplorerActions;
}

/** Renders notation-specific inputs in the standardized Parameters column. */
export function VectorExplorerParameters({ actions }: VectorExplorerParametersProps) {
  const state = actions.state;
  return <aside className="vector-controls"><h2>{UI_COPY.parametersTitle}</h2><VectorDimensionToggle value={state.dimension} onChange={actions.setDimension} /><VectorNotationSelector value={state.notation} onChange={actions.setNotation} /><VectorCountStepper value={state.vectors.length} onChange={actions.setVectorCount} />{renderNotationInputs(actions)}</aside>;
}

function renderNotationInputs(actions: VectorExplorerActions) {
  const notation = actions.state.notation;
  const parameter = notation === VECTOR_NOTATION_TYPES.parametricVector ? <VectorCoordinateControl label={UI_COPY.vectorParameterValue} value={actions.state.parameterValue} onChange={actions.setParameterValue} /> : null;
  const coefficients = notation === VECTOR_NOTATION_TYPES.linearCombination ? <CoefficientInputGroup values={actions.state.coefficients} isEnabled={actions.state.areCoefficientsEnabled} onChange={actions.updateCoefficient} onEnabledChange={actions.setCoefficientsEnabled} /> : null;
  return <>{parameter}{renderVectorInputs(actions)}{coefficients}</>;
}

function renderVectorInputs(actions: VectorExplorerActions) {
  const state = actions.state;
  return state.vectors.map((_, index) => <VectorInputShell actions={actions} index={index} key={index}>{renderVectorInput(actions, index)}</VectorInputShell>);
}

function renderVectorInput(actions: VectorExplorerActions, index: number) {
  const state = actions.state;
  if (state.notation === VECTOR_NOTATION_TYPES.columnVector) return renderColumn(actions, index);
  if (state.notation === VECTOR_NOTATION_TYPES.orderedTuple) return renderEquation(actions, index, state.equations[index]);
  if (state.notation === VECTOR_NOTATION_TYPES.parametricVector) return renderEquation(actions, index, state.parametricEquations[index]);
  return <VectorInputGroup index={index} name={state.vectorNames[index]} dimension={state.dimension} value={state.vectors[index]} onChange={(value) => actions.updateVector(index, value)} onNameChange={(value) => actions.updateVectorName(index, value)} />;
}

function renderColumn(actions: VectorExplorerActions, index: number) {
  const state = actions.state;
  return <VectorColumnInput dimension={state.dimension} index={index} name={state.vectorNames[index]} value={state.vectors[index]} onChange={(value) => actions.updateVector(index, value)} onNameChange={(value) => actions.updateVectorName(index, value)} />;
}

function renderEquation(actions: VectorExplorerActions, index: number, equation: string) {
  const state = actions.state;
  const isParametric = state.notation === VECTOR_NOTATION_TYPES.parametricVector;
  const update = isParametric ? actions.updateParametricEquation : actions.updateOrderedEquation;
  return <VectorEquationInput dimension={state.dimension} notation={state.notation} index={index} name={state.vectorNames[index]} parameterValue={state.parameterValue} value={equation} onChange={(value) => update(index, value)} onNameChange={(value) => actions.updateVectorName(index, value)} />;
}
