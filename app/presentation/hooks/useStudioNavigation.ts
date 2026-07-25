import { useState } from "react";
import { setUiLanguage, UI_LANGUAGES, type UiLanguage } from "../../domain/constants/uiCopy";
import type { SimulationDefinition } from "../models/LearningCatalogModels";
import { DEFAULT_LEARNING_NODE_ID, getLearningTree } from "../constants/learningTree";
import { SIMULATION_TOPIC_IDS, type SimulationTopicId } from "../constants/simulationCatalogIds";
import { findLearningNode } from "../services/LearningTreeService";
import { useDocumentLanguage } from "./useDocumentLanguage";

/** Owns learning navigation and language state for the studio shell. */
export function useStudioNavigation(initialLearningNodeId?: string) {
  const tree = getLearningTree();
  const initialNode = findLearningNode(tree, initialLearningNodeId ?? "");
  const initialSimulation = initialNode?.simulation?.isAvailable ? initialNode.simulation : undefined;
  const [activeSimulationId, setActiveSimulationId] = useState<SimulationTopicId>(initialSimulation?.id ?? SIMULATION_TOPIC_IDS.linearVibration);
  const [isHome, setIsHome] = useState(!initialSimulation);
  const languageState = useLanguageState();
  return { tree, initialNodeId: initialNode?.id ?? DEFAULT_LEARNING_NODE_ID, activeSimulationId, setActiveSimulationId, isHome, setIsHome, ...languageState };
}

function useLanguageState() {
  const [language, setLanguageState] = useState<UiLanguage>(UI_LANGUAGES.english);
  useDocumentLanguage(language);
  const setLanguage = (value: UiLanguage) => changeLanguage(value, setLanguageState);
  return { language, setLanguage };
}

function changeLanguage(language: UiLanguage, setLanguage: (value: UiLanguage) => void): void {
  setUiLanguage(language);
  setLanguage(language);
}

/** Opens an available simulation and applies its navigation state. */
export function openSimulation(simulation: SimulationDefinition, navigation: ReturnType<typeof useStudioNavigation>): void {
  navigation.setActiveSimulationId(simulation.id);
  navigation.setIsHome(false);
}

