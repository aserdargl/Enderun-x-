import { UI_COPY } from "../../domain/constants/uiCopy";
import type { LearningFoundation, SimulationDefinition } from "../models/LearningCatalogModels";
import { SIMULATION_PRESET_IDS, SIMULATION_TOPIC_IDS } from "./simulationCatalogIds";

export const PHYSICS_FOUNDATION_IDS = {
  classicalMechanics: "mechanics",
  electromagnetism: "electromagnetism",
  thermodynamics: "thermodynamics",
  statisticalPhysics: "statistical-physics",
  fluidMechanics: "fluid-mechanics",
  waveMechanicsAcoustics: "wave-mechanics-acoustics",
  opticsPhotonics: "optics-photonics",
  solidStateCondensedMatterPhysics: "solid-state-condensed-matter-physics",
  materialsPhysics: "materials-physics",
  quantumMechanics: "quantum-mechanics",
  atomicMolecularPhysics: "atomic-molecular-physics",
  nuclearPhysics: "nuclear-physics",
  particleHighEnergyPhysics: "particle-high-energy-physics",
  relativity: "relativity",
  astrophysicsCosmology: "astrophysics-cosmology",
  plasmaPhysics: "plasma-physics",
  biophysics: "biophysics",
  geophysics: "geophysics",
  quantumFieldTheory: "quantum-field-theory",
  stringTheoryQuantumGravity: "string-theory-quantum-gravity",
} as const;

/** Returns physics foundations in the active interface language. */
export function getPhysicsFoundations(): readonly LearningFoundation[] {
  return Object.entries(PHYSICS_FOUNDATION_IDS).map(([copyKey, id]) => ({
    id,
    label: UI_COPY[copyKey as keyof typeof PHYSICS_FOUNDATION_IDS],
    simulations: id === PHYSICS_FOUNDATION_IDS.classicalMechanics ? getMechanicsSimulations() : [],
  }));
}

function getMechanicsSimulations(): readonly SimulationDefinition[] {
  return [
    { id: SIMULATION_TOPIC_IDS.vectorMechanics, label: UI_COPY.vectorMechanics, isAvailable: true },
    { id: SIMULATION_TOPIC_IDS.projectileMotion, label: UI_COPY.projectileMotion },
    { id: SIMULATION_TOPIC_IDS.forceEquilibrium, label: UI_COPY.forceEquilibrium },
    { id: SIMULATION_TOPIC_IDS.inclinedPlaneFriction, label: UI_COPY.inclinedPlaneFriction },
    { id: SIMULATION_TOPIC_IDS.workEnergy, label: UI_COPY.workEnergy },
    { id: SIMULATION_TOPIC_IDS.impulseMomentum, label: UI_COPY.impulseMomentum },
    { id: SIMULATION_TOPIC_IDS.centerOfMass, label: UI_COPY.centerOfMass },
    { id: SIMULATION_TOPIC_IDS.rigidBodyRotation, label: UI_COPY.rigidBodyRotation },
    { id: SIMULATION_TOPIC_IDS.linearVibration, label: UI_COPY.linearVibration, isAvailable: true, defaultPresetId: SIMULATION_PRESET_IDS.linearVibrationDefault },
  ];
}
