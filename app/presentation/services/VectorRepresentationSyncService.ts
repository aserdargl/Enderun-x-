import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector3 } from "../../domain/entities/Vector3";
import type { ParametricVectorEquationParser } from "../../domain/services/ParametricVectorEquationParser";
import type { VectorEquationParser } from "../../domain/services/VectorEquationParser";
import { VECTOR_EQUATION_PATTERN } from "../../domain/constants/vectorEquationConstants";
import { getDefaultVector, getDefaultVectorName } from "../constants/vectorExplorerConstants";
import type { VectorExplorerState } from "../models/VectorExplorerState";
import type { IVectorCollectionResizeService } from "./IVectorCollectionResizeService";

/** Keeps every editable representation aligned with the same vector value. */
export class VectorRepresentationSyncService {
  constructor(
    private readonly fixedParser: VectorEquationParser,
    private readonly parametricParser: ParametricVectorEquationParser,
    private readonly resizeService: IVectorCollectionResizeService,
  ) {}

  /** Replaces a vector and derives both textual representations from it. */
  public updateVector(state: VectorExplorerState, index: number, vector: Vector3): VectorExplorerState {
    const equations = replace(state.equations, index, this.fixedParser.format(vector, state.dimension));
    const parametric = replace(state.parametricEquations, index, formatConstant(vector, state.dimension));
    return { ...state, vectors: replace(state.vectors, index, vector), equations, parametricEquations: parametric };
  }

  /** Applies a valid ordered tuple and turns its parametric form into a constant function. */
  public updateOrdered(state: VectorExplorerState, index: number, equation: string): VectorExplorerState {
    const next = { ...state, equations: replace(state.equations, index, equation) };
    const result = this.fixedParser.parse(equation, state.dimension);
    if (!result.isSuccess) return next;
    const parametric = replace(next.parametricEquations, index, formatConstant(result.value, state.dimension));
    return { ...next, vectors: replace(state.vectors, index, result.value), parametricEquations: parametric };
  }

  /** Applies a valid parametric expression at the active parameter value. */
  public updateParametric(state: VectorExplorerState, index: number, equation: string): VectorExplorerState {
    const parametric = replace(state.parametricEquations, index, equation);
    const next = { ...state, parametricEquations: parametric };
    const result = this.parametricParser.parse(equation, state.dimension, state.parameterValue);
    if (!result.isSuccess) return next;
    const equations = replace(state.equations, index, this.fixedParser.format(result.value, state.dimension));
    return { ...next, vectors: replace(state.vectors, index, result.value), equations };
  }

  /** Re-evaluates all parametric vectors for a new parameter value. */
  public updateParameter(state: VectorExplorerState, parameterValue: number): VectorExplorerState {
    const next = { ...state, parameterValue };
    const vectors = next.parametricEquations.map((equation, index) => this.evaluate(next, equation, index));
    const equations = vectors.map((vector) => this.fixedParser.format(vector, state.dimension));
    return { ...next, vectors, equations };
  }

  /** Resizes every representation without leaving a stale hidden input path. */
  public resize(state: VectorExplorerState, requested: number): VectorExplorerState {
    const vectors = this.resizeService.resize(state.vectors, requested, getDefaultVector);
    const names = this.resizeService.resize(state.vectorNames, requested, getDefaultVectorName);
    const coefficients = this.resizeService.resize(state.coefficients, requested, () => 1);
    const equations = this.resizeService.resize(state.equations, requested, (index) => this.fixedParser.format(vectors[index], state.dimension));
    const parametric = this.resizeService.resize(state.parametricEquations, requested, (index) => formatConstant(vectors[index], state.dimension));
    return { ...state, vectors, vectorNames: names, coefficients, equations, parametricEquations: parametric };
  }

  /** Converts every representation to a new vector dimension. */
  public changeDimension(state: VectorExplorerState, dimension: VectorDimension): VectorExplorerState {
    const equations = state.vectors.map((vector) => this.fixedParser.format(vector, dimension));
    const parametric = state.parametricEquations.map((equation) => resizeParametric(equation, dimension));
    return this.updateParameter({ ...state, dimension, equations, parametricEquations: parametric }, state.parameterValue);
  }

  private evaluate(state: VectorExplorerState, equation: string, index: number): Vector3 {
    const result = this.parametricParser.parse(equation, state.dimension, state.parameterValue);
    return result.isSuccess ? result.value : state.vectors[index];
  }
}

function formatConstant(vector: Vector3, dimension: VectorDimension): string {
  const components = dimension === 3 ? [vector.x, vector.y, vector.z] : [vector.x, vector.y];
  return `(${components.join(", ")})`;
}

function resizeParametric(equation: string, dimension: VectorDimension): string {
  const match = equation.match(VECTOR_EQUATION_PATTERN);
  if (!match) return equation;
  const components = match[1].split(",").map((value) => value.trim()).slice(0, dimension);
  while (components.length < dimension) components.push("0");
  return `(${components.join(", ")})`;
}

function replace<T>(values: readonly T[], index: number, value: T): readonly T[] {
  return values.map((current, currentIndex) => currentIndex === index ? value : current);
}
