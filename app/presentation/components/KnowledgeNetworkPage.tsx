"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { setUiLanguage, UI_COPY, UI_LANGUAGES, type UiLanguage } from "../../domain/constants/uiCopy";
import { DEFAULT_LEARNING_NODE_ID, getLearningTree } from "../constants/learningTree";
import { IMAGE_EXPORT_FILE_NAMES, IMAGE_EXPORT_TARGET_IDS } from "../constants/imageExportConstants";
import { useImageExport } from "../hooks/useImageExport";
import { createKnowledgeGraph } from "../services/KnowledgeGraphService";
import { createLearningNodeHref } from "../services/LearningNodeNavigationService";
import { imageExportService } from "../services/imageExportComposition";
import { AppHeader } from "./AppHeader";
import { KnowledgeGraphCanvas } from "./KnowledgeGraphCanvas";

/** Renders the standalone, line-based interactive topic network. */
export function KnowledgeNetworkPage() {
  const router = useRouter();
  const [language, setLanguageState] = useState<UiLanguage>(UI_LANGUAGES.english);
  const [selectedNodeId, setSelectedNodeId] = useState(DEFAULT_LEARNING_NODE_ID);
  const imageExport = useImageExport(imageExportService, IMAGE_EXPORT_TARGET_IDS.knowledgeNetwork, IMAGE_EXPORT_FILE_NAMES.knowledgeNetwork);
  const model = createKnowledgeGraph(getLearningTree());
  const selectedNode = model.nodes.find((node) => node.id === selectedNodeId) ?? model.nodes[0];
  useDocumentLanguage(language);
  const changeLanguage = (value: UiLanguage) => selectLanguage(value, setLanguageState);
  const openNode = (nodeId: string) => router.push(createLearningNodeHref(nodeId));
  return <main className="knowledge-network-page"><AppHeader exportError={imageExport.error} isExporting={imageExport.isExporting} language={language} onExport={imageExport.exportImage} onLanguageChange={changeLanguage} /><NetworkIntroduction /><div id={IMAGE_EXPORT_TARGET_IDS.knowledgeNetwork}><KnowledgeGraphCanvas model={model} selectedNodeId={selectedNode.id} onNodeOpen={openNode} onNodeSelect={setSelectedNodeId} /></div></main>;
}

function NetworkIntroduction() {
  return <section className="knowledge-network-intro"><div><p>{UI_COPY.knowledgeNetworkEyebrow}</p><h2>{UI_COPY.knowledgeNetworkTitle}</h2><span>{UI_COPY.knowledgeNetworkDescription}</span></div><Link href="/">← {UI_COPY.knowledgeNetworkBack}</Link></section>;
}

function selectLanguage(language: UiLanguage, setLanguage: (value: UiLanguage) => void): void {
  setUiLanguage(language);
  setLanguage(language);
}

function useDocumentLanguage(language: UiLanguage): void {
  useEffect(() => { document.documentElement.lang = language; }, [language]);
}
