import { useMemo } from "react";
import type { SpringMassState } from "../../domain/entities/SpringMassState";
import type { StudioDependencies } from "../models/StudioDependencies";
import { getEquationParameterProfile } from "../constants/equationParameterProfiles";
import type { useSpringControls } from "./useSpringControls";

/** Calculates the current physical state, mechanics, and samples. */
export function useSpringSimulationModel(controls: ReturnType<typeof useSpringControls>, dependencies: StudioDependencies) {
  const parameterProfile = getEquationParameterProfile(controls.equationId, controls.orientation);
  const state = useMemo(() => createState(controls.parameters, controls.orientation, parameterProfile.usesDerivedStiffness), [controls.parameters, controls.orientation, parameterProfile.usesDerivedStiffness]);
  const mechanics = useMemo(() => dependencies.springMechanicsCalculator.calculate(state), [dependencies, state]);
  const samples = useMemo(() => getSamples(state, dependencies), [dependencies, state]);
  return { state, mechanics, samples };
}

function createState(parameters: ReturnType<typeof useSpringControls>["parameters"], orientation: ReturnType<typeof useSpringControls>["orientation"], isStiffnessDerived: boolean): SpringMassState {
  const values = Object.fromEntries(parameters.map((parameter) => [parameter.id, parameter.value]));
  return { ...values, orientation, isStiffnessDerived } as unknown as SpringMassState;
}

function getSamples(state: SpringMassState, dependencies: StudioDependencies) {
  const result = dependencies.simulationRunner.execute(state);
  return result.isSuccess ? result.value : [];
}

