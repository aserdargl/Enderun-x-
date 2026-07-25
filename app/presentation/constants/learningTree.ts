import { UI_COPY } from "../../domain/constants/uiCopy";
import type { LearningFoundation, LearningSubject, SimulationDefinition } from "../models/LearningCatalogModels";
import { LEARNING_NODE_KINDS, type LearningTreeNode } from "../models/LearningTreeModels";
import { getLearningSubjects } from "./learningCatalog";
import { MATHEMATICS_FOUNDATION_IDS } from "./mathematicsFoundations";
import { PHYSICS_FOUNDATION_IDS } from "./physicsFoundations";
import { SIMULATION_TOPIC_IDS } from "./simulationCatalogIds";

export const DEFAULT_LEARNING_NODE_ID = "physics";

const NODE_RELATIONS: Readonly<Record<string, readonly string[]>> = {
  [SIMULATION_TOPIC_IDS.linearVibration]: [MATHEMATICS_FOUNDATION_IDS.differentialEquations, PHYSICS_FOUNDATION_IDS.waveMechanicsAcoustics, PHYSICS_FOUNDATION_IDS.materialsPhysics],
  [SIMULATION_TOPIC_IDS.vectorsVectorSpaces]: [SIMULATION_TOPIC_IDS.vectorMechanics, MATHEMATICS_FOUNDATION_IDS.geometryTopology],
  [SIMULATION_TOPIC_IDS.matricesMatrixAlgebra]: [SIMULATION_TOPIC_IDS.tensorsMultidimensionalArrays],
  [SIMULATION_TOPIC_IDS.tensorsMultidimensionalArrays]: [SIMULATION_TOPIC_IDS.matricesMatrixAlgebra],
  [SIMULATION_TOPIC_IDS.calculusWorkbench]: [MATHEMATICS_FOUNDATION_IDS.differentialEquations, MATHEMATICS_FOUNDATION_IDS.numericalMethods],
};

const NODE_PREREQUISITES: Readonly<Record<string, readonly string[]>> = {
  [SIMULATION_TOPIC_IDS.linearVibration]: [MATHEMATICS_FOUNDATION_IDS.differentialEquations, MATHEMATICS_FOUNDATION_IDS.linearAlgebra],
};

const NODE_MATHEMATICAL_FOUNDATIONS: Readonly<Record<string, readonly string[]>> = {
  [SIMULATION_TOPIC_IDS.vectorMechanics]: [SIMULATION_TOPIC_IDS.vectorsVectorSpaces],
};

/** Builds the localized, recursively navigable learning tree. */
export function getLearningTree(): readonly LearningTreeNode[] {
  return getLearningSubjects().map(createSubjectNode);
}

function createSubjectNode(subject: LearningSubject): LearningTreeNode {
  return createNode(subject.id, subject.label, getSubjectDescription(subject.id), LEARNING_NODE_KINDS.subject, subject.foundations.map(createFoundationNode));
}

function createFoundationNode(foundation: LearningFoundation): LearningTreeNode {
  const children = foundation.simulations.map(createSimulationNode);
  return createNode(foundation.id, foundation.label, UI_COPY.topicOverviewDescription, LEARNING_NODE_KINDS.topic, children);
}

function createSimulationNode(simulation: SimulationDefinition): LearningTreeNode {
  const description = getSimulationDescription(simulation.id);
  return { ...createNode(simulation.id, simulation.label, description, LEARNING_NODE_KINDS.simulation, []), simulation };
}

function createNode(id: string, label: string, description: string, kind: LearningTreeNode["kind"], children: readonly LearningTreeNode[]): LearningTreeNode {
  const mathematicalFoundationNodeIds = NODE_MATHEMATICAL_FOUNDATIONS[id] ?? [];
  return { id, label, description, kind, children, mathematicalFoundationNodeIds, prerequisiteNodeIds: NODE_PREREQUISITES[id] ?? [], relatedNodeIds: NODE_RELATIONS[id] ?? [] };
}

function getSubjectDescription(subjectId: string): string {
  if (subjectId === "mathematics") return UI_COPY.mathematicsLearningDescription;
  if (subjectId === "physics") return UI_COPY.physicsLearningDescription;
  return UI_COPY.chemistryLearningDescription;
}

function getSimulationDescription(simulationId: string): string {
  if (simulationId === SIMULATION_TOPIC_IDS.linearVibration) return UI_COPY.linearVibrationLearningDescription;
  if (simulationId === SIMULATION_TOPIC_IDS.vectorsVectorSpaces) return UI_COPY.vectorSpacesLearningDescription;
  if (simulationId === SIMULATION_TOPIC_IDS.vectorMechanics) return UI_COPY.vectorMechanicsLearningDescription;
  if (simulationId === SIMULATION_TOPIC_IDS.tensorsMultidimensionalArrays) return UI_COPY.tensorTopicPlaceholderDescription;
  if (simulationId === SIMULATION_TOPIC_IDS.calculusWorkbench) return UI_COPY.calculusLearningDescription;
  return UI_COPY.plannedSimulationDescription;
}
