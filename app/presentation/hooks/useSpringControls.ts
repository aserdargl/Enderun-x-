import { useState } from "react";
import { DEFAULT_EQUATION_ID } from "../../domain/constants/equationCatalog";
import type { EquationId } from "../../domain/entities/EquationDefinition";
import { SIMULATION_METRIC_IDS, type SimulationMetricId } from "../../domain/entities/SimulationMetric";
import { SYSTEM_ORIENTATIONS, type SystemOrientation } from "../../domain/entities/SystemOrientation";
import { DEFAULT_PARAMETERS } from "../constants/parameterDefinitions";

/** Owns editable spring simulation controls. */
export function useSpringControls() {
  const [parameters, setParameters] = useState(DEFAULT_PARAMETERS);
  const [orientation, setOrientation] = useState<SystemOrientation>(SYSTEM_ORIENTATIONS.horizontal);
  const [equationId, setEquationId] = useState<EquationId>(DEFAULT_EQUATION_ID);
  const [graphMetricId, setGraphMetricId] = useState<SimulationMetricId>(SIMULATION_METRIC_IDS.displacement);
  const [staticGraphMetricId, setStaticGraphMetricId] = useState<SimulationMetricId>(SIMULATION_METRIC_IDS.displacement);
  return { parameters, setParameters, orientation, setOrientation, equationId, setEquationId, graphMetricId, setGraphMetricId, staticGraphMetricId, setStaticGraphMetricId };
}

