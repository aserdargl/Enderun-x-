import type { ForceMotionBody } from "../../domain/entities/ForceMotionBody";
import type { ForceApplicationPoint } from "../models/ForceApplicationPoint";
import type { ForceMotionVisualForce } from "../models/ForceMotionVisualForce";
import type { ForceMotionUiState } from "../models/ForceMotionUiState";
import { FORCE_MOTION_OBJECT_TYPES } from "../models/ForceMotionObjectType";

export const FORCE_MOTION_DEFAULT_BODY: ForceMotionBody = {
  position: { x: 0, y: 0 },
  velocity: { x: 0, y: 0 },
};

export const FORCE_APPLICATION_POINT_IDS = {
  bottom: "bottom",
  left: "left",
  right: "right",
  top: "top",
} as const;

export const FORCE_APPLICATION_POINTS: readonly ForceApplicationPoint[] = [
  { id: FORCE_APPLICATION_POINT_IDS.top, xRatio: 0, yRatio: -0.5 },
  { id: FORCE_APPLICATION_POINT_IDS.right, xRatio: 0.5, yRatio: 0 },
  { id: FORCE_APPLICATION_POINT_IDS.bottom, xRatio: 0, yRatio: 0.5 },
  { id: FORCE_APPLICATION_POINT_IDS.left, xRatio: -0.5, yRatio: 0 },
];

export const FORCE_MOTION_FORCE_COLORS = ["#3f7668", "#bb7643", "#6a65a8", "#337b9f", "#9b5571"] as const;

export const FORCE_MOTION_DEFAULT_FORCES: readonly ForceMotionVisualForce[] = [
  { applicationPointId: FORCE_APPLICATION_POINT_IDS.right, color: FORCE_MOTION_FORCE_COLORS[0], id: "force-1", vector: { x: 36, y: 0 } },
];

export const FORCE_MOTION_DEFAULTS = {
  frictionCoefficient: 0.22,
  mass: 8,
} as const;

export const FORCE_MOTION_DEFAULT_STATE: ForceMotionUiState = {
  activeForceId: FORCE_MOTION_DEFAULT_FORCES[0].id,
  body: FORCE_MOTION_DEFAULT_BODY,
  forces: FORCE_MOTION_DEFAULT_FORCES,
  frictionCoefficient: FORCE_MOTION_DEFAULTS.frictionCoefficient,
  isFrictionEnabled: true,
  isRunning: false,
  mass: FORCE_MOTION_DEFAULTS.mass,
  objectType: FORCE_MOTION_OBJECT_TYPES.car,
};

export const FORCE_MOTION_LIMITS = {
  force: { minimum: -80, maximum: 80, step: 1 },
  friction: { minimum: 0, maximum: 1, physicalMinimum: 0, step: 0.01 },
  mass: { minimum: 1, maximum: 100, physicalMinimum: 0.1, step: 1 },
  maximumForces: 5,
  minimumForces: 1,
} as const;

export const FORCE_MOTION_ANIMATION = {
  maximumDeltaTime: 0.035,
  millisecondsPerSecond: 1000,
} as const;

export const FORCE_MOTION_CANVAS = {
  arrowLength: 92,
  bodyHeight: 54,
  bodyWidth: 92,
  centerX: 360,
  centerY: 220,
  forceLabelOffset: 13,
  applicationPointRadius: 6,
  gridSize: 40,
  height: 440,
  maximumBodyOffsetX: 225,
  maximumBodyOffsetY: 125,
  metersToPixels: 18,
  minimumVectorMagnitude: 0.001,
  velocityArrowScale: 12,
  width: 720,
} as const;

export const FORCE_MOTION_ARROW_MARKER = {
  height: 4,
  path: "M0 0 L4 2 L0 4Z",
  refX: 3.6,
  refY: 2,
  width: 4,
} as const;

export const FORCE_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;
export const FORCE_ACTIVE_SELECTOR_TEXT_COLOR = "#ffffff";
export const FORCE_MOTION_DECIMALS = 2;
