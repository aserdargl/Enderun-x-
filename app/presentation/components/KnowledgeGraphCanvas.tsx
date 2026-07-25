import { useState } from "react";
import { KNOWLEDGE_GRAPH_LAYOUT } from "../constants/knowledgeGraphConstants";
import type { KnowledgeGraphEdge, KnowledgeGraphModel, KnowledgeGraphNode } from "../models/KnowledgeGraphModels";
import { getConnectedNodeIds } from "../services/KnowledgeGraphService";
import { VisualizationSurface } from "../visualization/components/VisualizationSurface";
import { KnowledgeNodeContextMenu } from "./KnowledgeNodeContextMenu";

interface KnowledgeGraphCanvasProps {
  readonly model: KnowledgeGraphModel;
  readonly selectedNodeId: string;
  readonly onNodeSelect: (nodeId: string) => void;
  readonly onNodeOpen: (nodeId: string) => void;
}

interface NodeMenuState {
  readonly node: KnowledgeGraphNode;
  readonly x: number;
  readonly y: number;
}

/** Renders positioned topic nodes over their SVG branch and relation lines. */
export function KnowledgeGraphCanvas(props: KnowledgeGraphCanvasProps) {
  const [menu, setMenu] = useState<NodeMenuState>();
  const nodeMap = new Map(props.model.nodes.map((node) => [node.id, node]));
  const connectedIds = getConnectedNodeIds(props.model, props.selectedNodeId);
  const scale = KNOWLEDGE_GRAPH_LAYOUT.displayScale;
  const size = { width: props.model.width * scale, height: props.model.height * scale };
  const openMenu = (node: KnowledgeGraphNode, event: React.MouseEvent) => showNodeMenu(node, event, setMenu);
  const openNode = () => menu && props.onNodeOpen(menu.node.id);
  return <><VisualizationSurface className="knowledge-network-scroll"><div className="knowledge-graph-scale" style={size}><div className="knowledge-graph-canvas" style={{ width: props.model.width, height: props.model.height, transform: `scale(${scale})` }}><GraphEdges edges={props.model.edges} nodeMap={nodeMap} selectedNodeId={props.selectedNodeId} /><div className="knowledge-graph-nodes">{props.model.nodes.map((node) => <GraphNode connectedIds={connectedIds} key={node.id} node={node} selectedNodeId={props.selectedNodeId} onContextMenu={openMenu} onSelect={props.onNodeSelect} />)}</div></div></div></VisualizationSurface>{menu && <KnowledgeNodeContextMenu label={menu.node.label} x={menu.x} y={menu.y} onClose={() => setMenu(undefined)} onOpen={openNode} />}</>;
}

interface GraphEdgesProps {
  readonly edges: readonly KnowledgeGraphEdge[];
  readonly nodeMap: ReadonlyMap<string, KnowledgeGraphNode>;
  readonly selectedNodeId: string;
}

function GraphEdges(props: GraphEdgesProps) {
  return <svg aria-hidden="true" className="knowledge-graph-edges" viewBox={`0 0 ${KNOWLEDGE_GRAPH_LAYOUT.width} ${KNOWLEDGE_GRAPH_LAYOUT.height}`}><defs><marker id="knowledge-arrow" markerHeight="6" markerWidth="6" orient="auto" refX="5" refY="3"><path d="M0 0 L6 3 L0 6Z" /></marker></defs>{props.edges.map((edge) => renderEdge(edge, props))}</svg>;
}

function renderEdge(edge: KnowledgeGraphEdge, props: GraphEdgesProps) {
  const source = props.nodeMap.get(edge.sourceId);
  const target = props.nodeMap.get(edge.targetId);
  if (!source || !target) return null;
  const isActive = edge.sourceId === props.selectedNodeId || edge.targetId === props.selectedNodeId;
  return <path className={`knowledge-edge ${edge.kind}${isActive ? " is-active" : ""}`} d={createEdgePath(source, target)} key={edge.id} markerEnd={edge.kind === "prerequisite" ? "url(#knowledge-arrow)" : undefined} />;
}

interface GraphNodeProps {
  readonly connectedIds: ReadonlySet<string>;
  readonly node: KnowledgeGraphNode;
  readonly selectedNodeId: string;
  readonly onSelect: (nodeId: string) => void;
  readonly onContextMenu: (node: KnowledgeGraphNode, event: React.MouseEvent) => void;
}

function GraphNode(props: GraphNodeProps) {
  const isSelected = props.node.id === props.selectedNodeId;
  const isDimmed = !props.connectedIds.has(props.node.id);
  const className = `knowledge-graph-node ${props.node.kind}${isSelected ? " is-selected" : ""}${isDimmed ? " is-dimmed" : ""}`;
  return <button aria-pressed={isSelected} className={className} style={{ left: props.node.x, top: props.node.y }} type="button" onClick={() => props.onSelect(props.node.id)} onContextMenu={(event) => props.onContextMenu(props.node, event)}><span>{props.node.label}</span></button>;
}

function showNodeMenu(node: KnowledgeGraphNode, event: React.MouseEvent, setMenu: (menu: NodeMenuState) => void): void {
  event.preventDefault();
  setMenu({ node, x: event.clientX, y: event.clientY });
}

function createEdgePath(source: KnowledgeGraphNode, target: KnowledgeGraphNode): string {
  const layout = KNOWLEDGE_GRAPH_LAYOUT;
  const startX = source.x + layout.nodeWidth / 2;
  const startY = source.y + layout.nodeHeight;
  const endX = target.x + layout.nodeWidth / 2;
  const endY = target.y;
  const controlY = startY + (endY - startY) / 2;
  return `M ${startX} ${startY} C ${startX} ${controlY}, ${endX} ${controlY}, ${endX} ${endY}`;
}
