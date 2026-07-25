export interface SpringMechanics {
  readonly shearModulusPa: number;
  readonly stiffnessNPerM: number;
  readonly springMassKg: number;
  readonly effectiveMassKg: number;
  readonly naturalFrequencyHz: number;
  readonly dampingRatio: number;
  readonly springIndex: number;
  readonly maximumCompressionM: number;
  readonly staticExtensionM: number;
}
