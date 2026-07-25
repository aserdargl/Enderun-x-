import { KNOWLEDGE_GRAPH_LAYOUT } from "../constants/knowledgeGraphConstants";
import type { LearningTreeNode } from "../models/LearningTreeModels";
import {
  KNOWLEDGE_EDGE_KINDS,
  type KnowledgeEdgeKind,
  type KnowledgeGraphEdge,
  type KnowledgeGraphModel,
  type KnowledgeGraphNode,
} from "../models/KnowledgeGraphModels";

/** Builds a positioned graph from the shared recursive learning tree. */
export function createKnowledgeGraph(tree: readonly LearningTreeNode[]): KnowledgeGraphModel {
  const nodes = tree.flatMap(createSubjectGraphNodes);
  const hierarchy = tree.flatMap(createHierarchyEdges);
  const semantic = nodes.flatMap(createSemanticEdges);
  return { nodes, edges: [...hierarchy, ...semantic], width: KNOWLEDGE_GRAPH_LAYOUT.width, height: KNOWLEDGE_GRAPH_LAYOUT.height };
}

/** Returns the selected node and every node directly connected to it. */
export function getConnectedNodeIds(model: KnowledgeGraphModel, nodeId: string): ReadonlySet<string> {
  const connectedIds = new Set<string>([nodeId]);
  model.edges.filter((edge) => includesNode(edge, nodeId)).forEach((edge) => addEdgeNodes(connectedIds, edge));
  return connectedIds;
}

function createSubjectGraphNodes(subject: LearningTreeNode, subjectIndex: number): readonly KnowledgeGraphNode[] {
  const subjectNode = createGraphNode(subject, getSubjectPosition(subjectIndex));
  const foundations = subject.children.map((node, index) => createGraphNode(node, getFoundationPosition(subjectIndex, index)));
  const simulations = subject.children.flatMap((node) => node.children).map((node, index) => createGraphNode(node, getSimulationPosition(subjectIndex, index)));
  return [subjectNode, ...foundations, ...simulations];
}

function createHierarchyEdges(node: LearningTreeNode): readonly KnowledgeGraphEdge[] {
  const childEdges = node.children.map((child) => createEdge(node.id, child.id, KNOWLEDGE_EDGE_KINDS.hierarchy));
  return [...childEdges, ...node.children.flatMap(createHierarchyEdges)];
}

function createSemanticEdges(node: KnowledgeGraphNode): readonly KnowledgeGraphEdge[] {
  const foundations = node.source.mathematicalFoundationNodeIds.map((id) => createEdge(id, node.id, KNOWLEDGE_EDGE_KINDS.prerequisite));
  const prerequisites = node.source.prerequisiteNodeIds.map((id) => createEdge(id, node.id, KNOWLEDGE_EDGE_KINDS.prerequisite));
  const relations = node.source.relatedNodeIds.map((id) => createEdge(node.id, id, KNOWLEDGE_EDGE_KINDS.relation));
  return [...foundations, ...prerequisites, ...relations];
}

function createGraphNode(node: LearningTreeNode, position: { readonly x: number; readonly y: number }): KnowledgeGraphNode {
  return { id: node.id, kind: node.kind, label: node.label, source: node, ...position };
}

function createEdge(sourceId: string, targetId: string, kind: KnowledgeEdgeKind): KnowledgeGraphEdge {
  return { id: `${kind}:${sourceId}:${targetId}`, kind, sourceId, targetId };
}

function getSubjectPosition(subjectIndex: number) {
  const region = KNOWLEDGE_GRAPH_LAYOUT.subjectRegionWidth;
  return { x: subjectIndex * region + (region - KNOWLEDGE_GRAPH_LAYOUT.nodeWidth) / 2, y: KNOWLEDGE_GRAPH_LAYOUT.subjectTop };
}

function getFoundationPosition(subjectIndex: number, index: number) {
  return getGridPosition(subjectIndex, index, KNOWLEDGE_GRAPH_LAYOUT.foundationTop);
}

function getSimulationPosition(subjectIndex: number, index: number) {
  return getGridPosition(subjectIndex, index, KNOWLEDGE_GRAPH_LAYOUT.simulationTop);
}

function getGridPosition(subjectIndex: number, index: number, top: number) {
  const layout = KNOWLEDGE_GRAPH_LAYOUT;
  const column = index % layout.columnsPerSubject;
  const row = Math.floor(index / layout.columnsPerSubject);
  const x = subjectIndex * layout.subjectRegionWidth + 20 + column * (layout.nodeWidth + layout.columnGap);
  return { x, y: top + row * (layout.nodeHeight + layout.rowGap) };
}

function includesNode(edge: KnowledgeGraphEdge, nodeId: string): boolean {
  return edge.sourceId === nodeId || edge.targetId === nodeId;
}

function addEdgeNodes(nodeIds: Set<string>, edge: KnowledgeGraphEdge): void {
  nodeIds.add(edge.sourceId);
  nodeIds.add(edge.targetId);
}
