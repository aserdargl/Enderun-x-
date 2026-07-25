import type { LearningTreeNode } from "../models/LearningTreeModels";
import { findLearningPath, getLearningAvailabilityClass } from "../services/LearningTreeService";
import { UI_COPY } from "../../domain/constants/uiCopy";

interface LearningTreeProps {
  readonly nodes: readonly LearningTreeNode[];
  readonly selectedNodeId: string;
  readonly onSelect: (nodeId: string) => void;
}

/** Renders an arbitrarily deep curriculum tree. */
export function LearningTree(props: LearningTreeProps) {
  const selectedPath = findLearningPath(props.nodes, props.selectedNodeId);
  return <nav aria-label={UI_COPY.learningTreeLabel} className="knowledge-tree"><div className="knowledge-tree-root">{props.nodes.map((node) => renderNode(node, props, includesNode(selectedPath, node.id)))}</div></nav>;
}

function renderNode(node: LearningTreeNode, props: LearningTreeProps, isPathActive: boolean) {
  const isSelected = props.selectedNodeId === node.id;
  const availabilityClass = getLearningAvailabilityClass(node);
  const pathClass = isPathActive ? " is-path-active" : "";
  return <button aria-pressed={isSelected} className={`knowledge-tree-node ${node.kind} ${availabilityClass} is-root${pathClass}`} key={node.id} type="button" onClick={() => props.onSelect(node.id)}><span>{node.label}</span></button>;
}

function includesNode(path: readonly LearningTreeNode[], nodeId: string): boolean {
  return path.some((node) => node.id === nodeId);
}
