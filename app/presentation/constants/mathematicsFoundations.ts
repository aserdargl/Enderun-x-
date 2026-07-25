import { UI_COPY } from "../../domain/constants/uiCopy";
import type { LearningFoundation, SimulationDefinition } from "../models/LearningCatalogModels";
import { SIMULATION_TOPIC_IDS } from "./simulationCatalogIds";

export const MATHEMATICS_FOUNDATION_IDS = {
  linearAlgebra: "linear-algebra",
  calculus: "calculus",
  differentialEquations: "differential-equations",
  numericalMethods: "numerical-methods",
  probabilityStatistics: "probability-statistics",
  discreteMathematics: "discrete-mathematics",
  complexAnalysis: "complex-analysis",
  transformMethods: "transform-methods",
  optimization: "optimization",
  tensorCalculus: "tensor-calculus",
  geometryTopology: "geometry-topology",
  calculusOfVariations: "calculus-of-variations",
  abstractAlgebraGroupTheory: "abstract-algebra-group-theory",
  dynamicalSystemsChaosTheory: "dynamical-systems-chaos-theory",
  fuzzyLogicSetTheory: "fuzzy-logic-set-theory",
  informationTheory: "information-theory",
  fractalGeometry: "fractal-geometry",
  numberTheory: "number-theory",
  stochasticCalculus: "stochastic-calculus",
  categoryTheory: "category-theory",
} as const;

/** Returns mathematics foundations in the active interface language. */
export function getMathematicsFoundations(): readonly LearningFoundation[] {
  return Object.entries(MATHEMATICS_FOUNDATION_IDS).map(([copyKey, id]) => ({
    id,
    label: UI_COPY[copyKey as keyof typeof MATHEMATICS_FOUNDATION_IDS],
    simulations: getMathematicsSimulations(id),
  }));
}

function getMathematicsSimulations(foundationId: string): readonly SimulationDefinition[] {
  if (foundationId === MATHEMATICS_FOUNDATION_IDS.linearAlgebra) return getLinearAlgebraSimulations();
  if (foundationId === MATHEMATICS_FOUNDATION_IDS.calculus) return getCalculusSimulations();
  if (foundationId === MATHEMATICS_FOUNDATION_IDS.tensorCalculus) return getTensorCalculusSimulations();
  return [];
}

function getCalculusSimulations(): readonly SimulationDefinition[] {
  return [{ id: SIMULATION_TOPIC_IDS.calculusWorkbench, label: UI_COPY.calculusWorkbench, isAvailable: true }];
}

function getLinearAlgebraSimulations(): readonly SimulationDefinition[] {
  return [
    { id: SIMULATION_TOPIC_IDS.vectorsVectorSpaces, label: UI_COPY.vectorsVectorSpaces, isAvailable: true },
    { id: SIMULATION_TOPIC_IDS.matricesMatrixAlgebra, label: UI_COPY.matricesMatrixAlgebra, isAvailable: true },
    { id: SIMULATION_TOPIC_IDS.linearEquationSystems, label: UI_COPY.linearEquationSystems },
    { id: SIMULATION_TOPIC_IDS.determinants, label: UI_COPY.determinants },
    { id: SIMULATION_TOPIC_IDS.linearTransformations, label: UI_COPY.linearTransformations },
    { id: SIMULATION_TOPIC_IDS.eigenvaluesEigenvectors, label: UI_COPY.eigenvaluesEigenvectors },
    { id: SIMULATION_TOPIC_IDS.innerProductOrthogonality, label: UI_COPY.innerProductOrthogonality },
    { id: SIMULATION_TOPIC_IDS.numericalAdvancedLinearAlgebra, label: UI_COPY.numericalAdvancedLinearAlgebra },
  ];
}

function getTensorCalculusSimulations(): readonly SimulationDefinition[] {
  return [{ id: SIMULATION_TOPIC_IDS.tensorsMultidimensionalArrays, label: UI_COPY.tensorsMultidimensionalArrays, isAvailable: true }];
}
