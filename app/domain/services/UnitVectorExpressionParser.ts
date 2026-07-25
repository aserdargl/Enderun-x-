import { UNIT_VECTOR_EXPRESSION, UNIT_VECTOR_EXPRESSION_ERROR } from "../constants/unitVectorExpressionConstants";
import type { Vector3 } from "../entities/Vector3";
import type { VectorDimension } from "../entities/VectorDimension";
import { failure, success, type Result } from "../../shared/Result";

/** Parses and formats engineering unit-vector notation. */
export class UnitVectorExpressionParser {
  /** Parses expressions such as 2i + 3j or 2i + 3j - 4k. */
  public parse(input: string, dimension: VectorDimension): Result<Vector3> {
    const normalized = input.toLowerCase().replaceAll(" ", "");
    if (!UNIT_VECTOR_EXPRESSION.validCharactersPattern.test(normalized)) return failure(UNIT_VECTOR_EXPRESSION_ERROR);
    const terms = [...normalized.matchAll(UNIT_VECTOR_EXPRESSION.termPattern)];
    if (terms.length === 0 || terms.map((term) => term[0]).join("") !== normalized) return failure(UNIT_VECTOR_EXPRESSION_ERROR);
    const vector = terms.reduce(addTerm, { x: 0, y: 0, z: 0 });
    return dimension === 2 && vector.z !== 0 ? failure(UNIT_VECTOR_EXPRESSION_ERROR) : success(vector);
  }

  /** Formats one vector using i, j, and optional k unit vectors. */
  public format(vector: Vector3, dimension: VectorDimension): string {
    const terms = [`${formatNumber(vector.x)}i`, formatSigned(vector.y, "j")];
    if (dimension === 3) terms.push(formatSigned(vector.z, "k"));
    return terms.join(" ");
  }
}

function addTerm(vector: Vector3, match: RegExpMatchArray): Vector3 {
  const axis = ({ i: "x", j: "y", k: "z" } as const)[match[3] as "i" | "j" | "k"];
  const magnitude = Number(match[2] || 1) * (match[1] === "-" ? -1 : 1);
  return { ...vector, [axis]: vector[axis] + magnitude };
}

function formatSigned(value: number, suffix: string): string {
  return `${value < 0 ? "-" : "+"} ${formatNumber(Math.abs(value))}${suffix}`;
}

function formatNumber(value: number): string {
  return Number(value.toFixed(2)).toString();
}

