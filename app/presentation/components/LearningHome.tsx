import { useState } from "react";
import Link from "next/link";
import type { UiLanguage } from "../../domain/constants/uiCopy";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { DEFAULT_LEARNING_NODE_ID } from "../constants/learningTree";
import { IMAGE_EXPORT_FILE_NAMES, IMAGE_EXPORT_TARGET_IDS } from "../constants/imageExportConstants";
import { useImageExport } from "../hooks/useImageExport";
import type { SimulationDefinition } from "../models/LearningCatalogModels";
import type { LearningTreeNode } from "../models/LearningTreeModels";
import { findLearningNode, findLearningPath } from "../services/LearningTreeService";
import { imageExportService } from "../services/imageExportComposition";
import { AppHeader } from "./AppHeader";
import { EnderunMobileLauncher } from "./EnderunMobileLauncher";
import { LearningNodeDetails } from "./LearningNodeDetails";
import { LearningTree } from "./LearningTree";

interface LearningHomeProps {
  readonly initialNodeId: string;
  readonly language: UiLanguage;
  readonly tree: readonly LearningTreeNode[];
  readonly onLanguageChange: (language: UiLanguage) => void;
  readonly onSimulationSelect: (simulation: SimulationDefinition) => void;
}

/** Renders the curriculum-first Enderun home experience. */
export function LearningHome(props: LearningHomeProps) {
  const [selectedNodeId, setSelectedNodeId] = useState(props.initialNodeId || DEFAULT_LEARNING_NODE_ID);
  const imageExport = useImageExport(imageExportService, IMAGE_EXPORT_TARGET_IDS.home, IMAGE_EXPORT_FILE_NAMES.home);
  const selectedNode = findLearningNode(props.tree, selectedNodeId) ?? props.tree[0];
  const selectedPath = findLearningPath(props.tree, selectedNode.id);
  const rootNode = selectedPath[0] ?? selectedNode;
  const selectNode = (nodeId: string) => selectLearningNode(props.tree, nodeId, setSelectedNodeId, props.onSimulationSelect);
  return <main className="learning-home"><AppHeader exportError={imageExport.error} isExporting={imageExport.isExporting} language={props.language} onExport={imageExport.exportImage} onLanguageChange={props.onLanguageChange} /><section className="learning-home-intro"><p>{UI_COPY.learningCatalogTitle}</p><h2><Link className="learning-home-title-link" href="/knowledge-network">{UI_COPY.learningHomeTitle}</Link></h2><span>{UI_COPY.learningHomeDescription}</span><EnderunMobileLauncher /></section><div className="learning-explorer" id={IMAGE_EXPORT_TARGET_IDS.home}><LearningTree nodes={props.tree} selectedNodeId={selectedNode.id} onSelect={selectNode} /><LearningNodeDetails expandedNodeIds={selectedPath.map((node) => node.id)} node={rootNode} selectedNodeId={selectedNode.id} tree={props.tree} onNodeSelect={selectNode} /></div></main>;
}

function selectLearningNode(nodes: readonly LearningTreeNode[], nodeId: string, onNodeSelect: (nodeId: string) => void, onSimulationSelect: (simulation: SimulationDefinition) => void): void {
  const node = findLearningNode(nodes, nodeId);
  if (node?.simulation?.isAvailable) return onSimulationSelect(node.simulation);
  onNodeSelect(nodeId);
}
