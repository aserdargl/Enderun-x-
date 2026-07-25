import type { SimulationDefinition } from "./LearningCatalogModels";

export const LEARNING_NODE_KINDS = {
  subject: "subject",
  topic: "topic",
  simulation: "simulation",
} as const;

export type LearningNodeKind = (typeof LEARNING_NODE_KINDS)[keyof typeof LEARNING_NODE_KINDS];

export interface LearningTreeNode {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly kind: LearningNodeKind;
  readonly children: readonly LearningTreeNode[];
  readonly mathematicalFoundationNodeIds: readonly string[];
  readonly prerequisiteNodeIds: readonly string[];
  readonly relatedNodeIds: readonly string[];
  readonly simulation?: SimulationDefinition;
}
