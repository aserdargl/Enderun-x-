export const VECTOR_MECHANICS_WORKSPACE_MODES = {
  analysis: "analysis",
  motion: "motion",
} as const;

export type VectorMechanicsWorkspaceMode = typeof VECTOR_MECHANICS_WORKSPACE_MODES[keyof typeof VECTOR_MECHANICS_WORKSPACE_MODES];

