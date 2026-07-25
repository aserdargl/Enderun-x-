import { UI_COPY } from "../../domain/constants/uiCopy";
import type { LearningTreeNode } from "../models/LearningTreeModels";
import { findLearningNode, getLearningAvailabilityClass, hasAvailableSimulation, resolveLearningNodes } from "../services/LearningTreeService";

interface LearningNodeDetailsProps {
  readonly expandedNodeIds: readonly string[];
  readonly node: LearningTreeNode;
  readonly selectedNodeId: string;
  readonly tree: readonly LearningTreeNode[];
  readonly onNodeSelect: (nodeId: string) => void;
}

/** Presents context, branches, relationships, and the final learning action. */
export function LearningNodeDetails(props: LearningNodeDetailsProps) {
  const connectionNode = findLearningNode(props.tree, props.selectedNodeId) ?? props.node;
  const foundations = resolveLearningNodes(props.tree, connectionNode.mathematicalFoundationNodeIds);
  const prerequisites = resolveLearningNodes(props.tree, connectionNode.prerequisiteNodeIds);
  const related = resolveLearningNodes(props.tree, connectionNode.relatedNodeIds);
  const isAvailable = hasAvailableSimulation(props.node);
  return <article className="learning-node-details"><header><p>{UI_COPY.topicOverview}</p><h2>{props.node.label}</h2><span className={`learning-status ${isAvailable ? "is-available" : ""}`}>{isAvailable ? UI_COPY.availableNow : UI_COPY.plannedContent}</span></header><p className="learning-node-description">{props.node.description}</p>{renderBranches(props)}{renderConnections(UI_COPY.mathematicalFoundations, foundations, props.onNodeSelect)}{renderConnections(UI_COPY.prerequisites, prerequisites, props.onNodeSelect, UI_COPY.noPrerequisites)}{renderConnections(UI_COPY.relatedTopics, related, props.onNodeSelect)}</article>;
}

function renderBranches(props: LearningNodeDetailsProps) {
  if (props.node.children.length === 0) return null;
  return <section className="learning-detail-section"><h3>{UI_COPY.childTopics}</h3><div className="learning-branch-grid">{props.node.children.map((child) => renderBranchNode(child, props))}</div></section>;
}

function renderBranchNode(node: LearningTreeNode, props: LearningNodeDetailsProps): React.ReactNode {
  const isExpanded = props.expandedNodeIds.includes(node.id) && node.children.length > 0;
  const isSelected = props.selectedNodeId === node.id;
  const pathClass = props.expandedNodeIds.includes(node.id) ? " is-path-active" : "";
  const availabilityClass = getLearningAvailabilityClass(node);
  return <div className={`learning-branch-node${pathClass}`} key={node.id}><button aria-expanded={node.children.length > 0 ? isExpanded : undefined} aria-pressed={isSelected} className={`learning-branch-card ${availabilityClass}`} type="button" onClick={() => props.onNodeSelect(node.id)}><strong>{node.label}</strong><small>{hasAvailableSimulation(node) ? UI_COPY.availableNow : UI_COPY.plannedContent}</small></button>{isExpanded && <div className="learning-branch-children">{node.children.map((child) => renderBranchNode(child, props))}</div>}</div>;
}

function renderConnections(title: string, nodes: readonly LearningTreeNode[], onSelect: (nodeId: string) => void, emptyText?: string) {
  if (nodes.length === 0 && !emptyText) return null;
  return <section className="learning-detail-section"><h3>{title}</h3>{nodes.length === 0 ? <p>{emptyText}</p> : <div className="learning-connection-list">{nodes.map((node) => <button key={node.id} type="button" onClick={() => onSelect(node.id)}>{node.label}</button>)}</div>}</section>;
}
