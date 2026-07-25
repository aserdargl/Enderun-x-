import type { LearningNodeKind, LearningTreeNode } from "./LearningTreeModels";

export const KNOWLEDGE_EDGE_KINDS = {
  hierarchy: "hierarchy",
  prerequisite: "prerequisite",
  relation: "relation",
} as const;

export type KnowledgeEdgeKind = (typeof KNOWLEDGE_EDGE_KINDS)[keyof typeof KNOWLEDGE_EDGE_KINDS];

export interface KnowledgeGraphPosition {
  readonly x: number;
  readonly y: number;
}

export interface KnowledgeGraphNode extends KnowledgeGraphPosition {
  readonly id: string;
  readonly kind: LearningNodeKind;
  readonly label: string;
  readonly source: LearningTreeNode;
}

export interface KnowledgeGraphEdge {
  readonly id: string;
  readonly kind: KnowledgeEdgeKind;
  readonly sourceId: string;
  readonly targetId: string;
}

export interface KnowledgeGraphModel {
  readonly edges: readonly KnowledgeGraphEdge[];
  readonly height: number;
  readonly nodes: readonly KnowledgeGraphNode[];
  readonly width: number;
}

