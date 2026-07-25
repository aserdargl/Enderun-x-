export const VECTOR_NOTATION_TYPES = {
  orderedTuple: "ordered-tuple",
  columnVector: "column-vector",
  parametricVector: "parametric-vector",
  linearCombination: "linear-combination",
} as const;

export type VectorNotationType = (typeof VECTOR_NOTATION_TYPES)[keyof typeof VECTOR_NOTATION_TYPES];
