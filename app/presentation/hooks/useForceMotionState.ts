import { useCallback, useState, type Dispatch, type SetStateAction } from "react";
import type { ForceMotionConfiguration } from "../../domain/entities/ForceMotionConfiguration";
import type { Vector2 } from "../../domain/entities/Vector2";
import type { IForceMotionService } from "../../domain/services/IForceMotionService";
import { FORCE_APPLICATION_POINTS, FORCE_COLOR_PATTERN, FORCE_MOTION_DEFAULT_STATE, FORCE_MOTION_FORCE_COLORS, FORCE_MOTION_LIMITS } from "../constants/forceMotionConstants";
import type { ForceMotionVisualForce } from "../models/ForceMotionVisualForce";
import type { ForceMotionObjectType } from "../models/ForceMotionObjectType";
import type { ForceMotionUiState } from "../models/ForceMotionUiState";
import { useForceMotionAnimation } from "./useForceMotionAnimation";

/** Owns editable force-motion inputs and the evolving physical body state. */
export function useForceMotionState(service: IForceMotionService) {
  const [state, setState] = useState<ForceMotionUiState>(FORCE_MOTION_DEFAULT_STATE);
  const advance = useCallback((deltaTime: number) => setState((current) => advanceState(service, current, deltaTime)), [service]);
  useForceMotionAnimation(state.isRunning, advance);
  const configuration = getConfiguration(state);
  const analysis = service.analyze(state.body, state.forces, configuration);
  return { ...state, analysis, configuration, ...createActions(setState) };
}

function createActions(setState: Dispatch<SetStateAction<ForceMotionUiState>>) {
  const setFrictionCoefficient = (value: number) => updateValue(setState, "frictionCoefficient", value);
  const setFrictionEnabled = (value: boolean) => updateValue(setState, "isFrictionEnabled", value);
  const setMass = (value: number) => updateValue(setState, "mass", value);
  const setObjectType = (value: ForceMotionObjectType) => updateValue(setState, "objectType", value);
  const setRunning = (value: boolean) => updateValue(setState, "isRunning", value);
  const selectForce = (id: string) => updateValue(setState, "activeForceId", id);
  const updateForce = (id: string, axis: keyof Vector2, value: number) => setState((state) => ({ ...state, forces: updateForceVector(state.forces, id, axis, value) }));
  const updateForceColor = (id: string, color: string) => setState((state) => ({ ...state, forces: updateVisualForce(state.forces, id, "color", color) }));
  const updateApplicationPoint = (pointId: string) => setState((state) => ({ ...state, forces: updateVisualForce(state.forces, state.activeForceId, "applicationPointId", pointId) }));
  const removeForce = (id: string) => setState((state) => removeForceFromState(state, id));
  const addForce = () => setState(addForceToState);
  const reset = () => setState(FORCE_MOTION_DEFAULT_STATE);
  return { addForce, removeForce, reset, selectForce, setFrictionCoefficient, setFrictionEnabled, setMass, setObjectType, setRunning, updateApplicationPoint, updateForce, updateForceColor };
}

function advanceState(service: IForceMotionService, state: ForceMotionUiState, deltaTime: number): ForceMotionUiState {
  const result = service.advance(state.body, state.forces, getConfiguration(state), deltaTime);
  return result.isSuccess ? { ...state, body: result.value } : state;
}

function getConfiguration(state: ForceMotionUiState): ForceMotionConfiguration {
  return { frictionCoefficient: state.frictionCoefficient, isFrictionEnabled: state.isFrictionEnabled, mass: state.mass };
}

function updateValue<Key extends keyof ForceMotionUiState>(setState: Dispatch<SetStateAction<ForceMotionUiState>>, key: Key, value: ForceMotionUiState[Key]) {
  setState((state) => ({ ...state, [key]: value }));
}

function updateForceVector(forces: readonly ForceMotionVisualForce[], id: string, axis: keyof Vector2, value: number): readonly ForceMotionVisualForce[] {
  if (!Number.isFinite(value)) return forces;
  return forces.map((force) => force.id === id ? { ...force, vector: { ...force.vector, [axis]: value } } : force);
}

function updateVisualForce<Key extends "applicationPointId" | "color">(forces: readonly ForceMotionVisualForce[], id: string, key: Key, value: ForceMotionVisualForce[Key]): readonly ForceMotionVisualForce[] {
  if (key === "color" && !FORCE_COLOR_PATTERN.test(value)) return forces;
  if (key === "applicationPointId" && !FORCE_APPLICATION_POINTS.some((point) => point.id === value)) return forces;
  return forces.map((force) => force.id === id ? { ...force, [key]: value } : force);
}

function removeForceFromState(state: ForceMotionUiState, id: string): ForceMotionUiState {
  if (state.forces.length <= FORCE_MOTION_LIMITS.minimumForces) return state;
  const forces = state.forces.filter((force) => force.id !== id);
  const activeForceId = state.activeForceId === id ? forces[0].id : state.activeForceId;
  return { ...state, activeForceId, forces };
}

function addForceToState(state: ForceMotionUiState): ForceMotionUiState {
  if (state.forces.length >= FORCE_MOTION_LIMITS.maximumForces) return state;
  const force = createForce(state.forces);
  return { ...state, activeForceId: force.id, forces: [...state.forces, force] };
}

function createForce(forces: readonly ForceMotionVisualForce[]): ForceMotionVisualForce {
  const usedIds = new Set(forces.map((force) => force.id));
  let index = forces.length + 1;
  while (usedIds.has(`force-${index}`)) index += 1;
  const color = FORCE_MOTION_FORCE_COLORS[(index - 1) % FORCE_MOTION_FORCE_COLORS.length];
  const point = FORCE_APPLICATION_POINTS[(index - 1) % FORCE_APPLICATION_POINTS.length];
  return { applicationPointId: point.id, color, id: `force-${index}`, vector: { x: 0, y: 24 } };
}
