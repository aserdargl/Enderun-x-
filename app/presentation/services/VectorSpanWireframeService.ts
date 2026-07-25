import type { Vector3 } from "../../domain/entities/Vector3";
import { VECTOR_SPAN_WIREFRAME } from "../constants/vectorExplorerConstants";
import type { VectorSpanWireframeLine, VectorSpanWireframeModel } from "../models/VectorSpanWireframeModel";

type VectorPair = readonly [Vector3, Vector3];

/** Builds a neutral engineering wireframe for a two-dimensional vector span. */
export class VectorSpanWireframeService {
  /** Creates a bounded orthonormal line grid only for a rank-two span. */
  public create(vectors: readonly Vector3[], rank: number, viewportExtent: number): VectorSpanWireframeModel {
    if (rank !== VECTOR_SPAN_WIREFRAME.visibleRank) return { lines: [] };
    const pair = findIndependentPair(vectors);
    if (!pair) return { lines: [] };
    const radius = viewportExtent * VECTOR_SPAN_WIREFRAME.extentRatio;
    return { lines: createLines(createOrthonormalBasis(pair), radius) };
  }
}

function findIndependentPair(vectors: readonly Vector3[]): VectorPair | null {
  for (let first = 0; first < vectors.length; first += 1) {
    for (let second = first + 1; second < vectors.length; second += 1) {
      if (magnitude(cross(vectors[first], vectors[second])) > VECTOR_SPAN_WIREFRAME.independenceEpsilon) return [vectors[first], vectors[second]];
    }
  }
  return null;
}

function createOrthonormalBasis(pair: VectorPair): VectorPair {
  const first = normalize(pair[0]);
  const projection = scale(first, dot(pair[1], first));
  return [first, normalize(subtract(pair[1], projection))];
}

function createLines(basis: VectorPair, radius: number): readonly VectorSpanWireframeLine[] {
  const divisions = VECTOR_SPAN_WIREFRAME.divisions;
  const values = Array.from({ length: divisions + 1 }, (_, index) => -radius + index * radius * 2 / divisions);
  return values.flatMap((value) => [createLine(basis, -radius, radius, value, value), createLine(basis, value, value, -radius, radius)]);
}

function createLine(basis: VectorPair, firstStart: number, firstEnd: number, secondStart: number, secondEnd: number): VectorSpanWireframeLine {
  return { start: combine(basis, firstStart, secondStart), end: combine(basis, firstEnd, secondEnd) };
}

function combine(basis: VectorPair, first: number, second: number): Vector3 {
  return add(scale(basis[0], first), scale(basis[1], second));
}

function cross(first: Vector3, second: Vector3): Vector3 {
  return { x: first.y * second.z - first.z * second.y, y: first.z * second.x - first.x * second.z, z: first.x * second.y - first.y * second.x };
}

function dot(first: Vector3, second: Vector3): number { return first.x * second.x + first.y * second.y + first.z * second.z; }
function magnitude(vector: Vector3): number { return Math.hypot(vector.x, vector.y, vector.z); }
function normalize(vector: Vector3): Vector3 { return scale(vector, 1 / magnitude(vector)); }
function scale(vector: Vector3, value: number): Vector3 { return { x: vector.x * value, y: vector.y * value, z: vector.z * value }; }
function subtract(first: Vector3, second: Vector3): Vector3 { return { x: first.x - second.x, y: first.y - second.y, z: first.z - second.z }; }
function add(first: Vector3, second: Vector3): Vector3 { return { x: first.x + second.x, y: first.y + second.y, z: first.z + second.z }; }

