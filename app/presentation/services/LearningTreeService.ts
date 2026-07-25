import type { LearningTreeNode } from "../models/LearningTreeModels";

/** Finds a node anywhere in a recursive learning tree. */
export function findLearningNode(nodes: readonly LearningTreeNode[], nodeId: string): LearningTreeNode | undefined {
  for (const node of nodes) {
    if (node.id === nodeId) return node;
    const match = findLearningNode(node.children, nodeId);
    if (match) return match;
  }
  return undefined;
}

/** Returns the root-to-node path for a learning node. */
export function findLearningPath(nodes: readonly LearningTreeNode[], nodeId: string): readonly LearningTreeNode[] {
  for (const node of nodes) {
    if (node.id === nodeId) return [node];
    const childPath = findLearningPath(node.children, nodeId);
    if (childPath.length > 0) return [node, ...childPath];
  }
  return [];
}

/** Resolves stable node identifiers while preserving their requested order. */
export function resolveLearningNodes(nodes: readonly LearningTreeNode[], nodeIds: readonly string[]): readonly LearningTreeNode[] {
  return nodeIds.map((nodeId) => findLearningNode(nodes, nodeId)).filter((node): node is LearningTreeNode => node !== undefined);
}

/** Reports whether a node or any descendant has a runnable simulation. */
export function hasAvailableSimulation(node: LearningTreeNode): boolean {
  return node.simulation?.isAvailable === true || node.children.some(hasAvailableSimulation);
}

/** Returns the shared visual state for available and planned learning nodes. */
export function getLearningAvailabilityClass(node: LearningTreeNode): string {
  return hasAvailableSimulation(node) ? "has-available-content" : "is-planned-content";
}
