import { UI_COPY } from "../../domain/constants/uiCopy";
import type { LearningFoundation } from "../models/LearningCatalogModels";

export const CHEMISTRY_FOUNDATION_IDS = {
  generalChemistry: "general-chemistry",
  analyticalChemistry: "analytical-chemistry",
  inorganicChemistry: "inorganic-chemistry",
  organicChemistry: "organic-chemistry",
  physicalChemistry: "physical-chemistry",
  biochemistry: "biochemistry",
  electrochemistry: "electrochemistry",
  thermochemistry: "thermochemistry",
  polymerChemistry: "polymer-chemistry",
  materialsSolidStateChemistry: "materials-solid-state-chemistry",
  quantumChemistry: "quantum-chemistry",
  environmentalChemistry: "environmental-chemistry",
  nuclearChemistry: "nuclear-chemistry",
  industrialChemistry: "industrial-chemistry",
  spectroscopy: "spectroscopy",
  computationalChemistry: "computational-chemistry",
  photochemistry: "photochemistry",
  medicinalPharmaceuticalChemistry: "medicinal-pharmaceutical-chemistry",
  supramolecularChemistry: "supramolecular-chemistry",
  astrochemistry: "astrochemistry",
} as const;

/** Returns chemistry foundations in the active interface language. */
export function getChemistryFoundations(): readonly LearningFoundation[] {
  return Object.entries(CHEMISTRY_FOUNDATION_IDS).map(([copyKey, id]) => ({
    id,
    label: UI_COPY[copyKey as keyof typeof CHEMISTRY_FOUNDATION_IDS],
    simulations: [],
  }));
}

