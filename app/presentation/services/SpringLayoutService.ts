import type { SimulationSample } from "../../domain/entities/SimulationSample";
import { SYSTEM_ORIENTATIONS, type SystemOrientation } from "../../domain/entities/SystemOrientation";
import type { MassAxisGeometryService } from "./MassAxisGeometryService";

export class SpringLayoutService {
  public constructor(private readonly geometryService: MassAxisGeometryService) {}

  /** Calculates the mass position along the active scene axis. */
  public getMassPosition(samples: SimulationSample[], frameIndex: number, orientation: SystemOrientation, staticExtensionM: number): number {
    const sample = samples[frameIndex] ?? samples[0];
    return this.geometryService.getAxisPosition(sample?.positionM ?? 0, orientation, this.getStaticExtension(orientation, staticExtensionM));
  }

  /** Calculates the mass-dependent vertical equilibrium position. */
  public getEquilibriumPosition(orientation: SystemOrientation, staticExtensionM: number): number {
    return this.geometryService.getAxisPosition(0, orientation, this.getStaticExtension(orientation, staticExtensionM));
  }

  private getStaticExtension(orientation: SystemOrientation, staticExtensionM: number): number {
    return orientation === SYSTEM_ORIENTATIONS.vertical ? staticExtensionM : 0;
  }
}
