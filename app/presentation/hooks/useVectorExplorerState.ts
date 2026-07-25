import { useState } from "react";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector3 } from "../../domain/entities/Vector3";
import { ParametricVectorEquationParser } from "../../domain/services/ParametricVectorEquationParser";
import { ScalarExpressionEvaluator } from "../../domain/services/ScalarExpressionEvaluator";
import { VectorEquationParser } from "../../domain/services/VectorEquationParser";
import { DEFAULT_VECTOR_EXPLORER_STATE } from "../constants/vectorExplorerConstants";
import type { VectorNotationType } from "../models/VectorNotationType";
import type { VectorExplorerState } from "../models/VectorExplorerState";
import { VectorRepresentationSyncService } from "../services/VectorRepresentationSyncService";
import { vectorCollectionResizeService } from "../services/vectorCollectionComposition";

const equationParser = new VectorEquationParser();
const scalarEvaluator = new ScalarExpressionEvaluator();
const parametricParser = new ParametricVectorEquationParser(scalarEvaluator);
const syncService = new VectorRepresentationSyncService(equationParser, parametricParser, vectorCollectionResizeService);

export interface VectorExplorerActions {
  readonly state: VectorExplorerState;
  readonly setNotation: (notation: VectorNotationType) => void;
  readonly setDimension: (dimension: VectorDimension) => void;
  readonly setVectorCount: (count: number) => void;
  readonly updateVector: (index: number, vector: Vector3) => void;
  readonly updateOrderedEquation: (index: number, equation: string) => void;
  readonly updateParametricEquation: (index: number, equation: string) => void;
  readonly updateVectorName: (index: number, name: string) => void;
  readonly setParameterValue: (value: number) => void;
  readonly updateCoefficient: (index: number, value: number) => void;
  readonly updateCoefficients: (values: readonly number[]) => void;
  readonly setCoefficientsEnabled: (value: boolean) => void;
  readonly reset: () => void;
}

/** Owns the single state path shared by every notation and dimension. */
export function useVectorExplorerState(): VectorExplorerActions {
  const [state, setState] = useState(DEFAULT_VECTOR_EXPLORER_STATE);
  const setNotation = (notation: VectorNotationType) => setState((current) => ({ ...current, notation }));
  const setDimension = (dimension: VectorDimension) => setState((current) => syncService.changeDimension(current, dimension));
  const setVectorCount = (count: number) => setState((current) => syncService.resize(current, count));
  const updateVector = (index: number, vector: Vector3) => setState((current) => syncService.updateVector(current, index, vector));
  const updateOrderedEquation = (index: number, equation: string) => setState((current) => syncService.updateOrdered(current, index, equation));
  const updateParametricEquation = (index: number, equation: string) => setState((current) => syncService.updateParametric(current, index, equation));
  const updateVectorName = (index: number, name: string) => setState((current) => ({ ...current, vectorNames: replace(current.vectorNames, index, name) }));
  const setParameterValue = (parameterValue: number) => setState((current) => syncService.updateParameter(current, parameterValue));
  const updateCoefficient = (index: number, value: number) => setState((current) => ({ ...current, coefficients: replace(current.coefficients, index, value) }));
  const updateCoefficients = (coefficients: readonly number[]) => setState((current) => ({ ...current, coefficients }));
  const setCoefficientsEnabled = (areCoefficientsEnabled: boolean) => setState((current) => ({ ...current, areCoefficientsEnabled }));
  const reset = () => setState(DEFAULT_VECTOR_EXPLORER_STATE);
  return { state, setNotation, setDimension, setVectorCount, updateVector, updateOrderedEquation, updateParametricEquation, updateVectorName, setParameterValue, updateCoefficient, updateCoefficients, setCoefficientsEnabled, reset };
}

function replace<T>(values: readonly T[], index: number, value: T): readonly T[] {
  return values.map((current, currentIndex) => currentIndex === index ? value : current);
}
