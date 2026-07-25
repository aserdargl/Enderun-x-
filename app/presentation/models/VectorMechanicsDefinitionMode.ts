export const VECTOR_MECHANICS_DEFINITION_MODES = {
  components: "components",
  unitVector: "unit-vector",
  magnitudeDirection: "magnitude-direction",
} as const;

export type VectorMechanicsDefinitionMode = typeof VECTOR_MECHANICS_DEFINITION_MODES[keyof typeof VECTOR_MECHANICS_DEFINITION_MODES];

