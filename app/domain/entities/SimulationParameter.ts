import type { SystemOrientation } from "./SystemOrientation";

export interface SimulationParameter {
  readonly id: string;
  readonly label: string;
  readonly unit: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
  readonly groupId: string;
  readonly orientations?: readonly SystemOrientation[];
}
