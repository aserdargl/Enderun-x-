import { GIGAPASCALS_TO_PASCALS } from "../../domain/constants/springConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { SpringMechanics } from "../../domain/entities/SpringMechanics";
import { DERIVED_PARAMETER_IDS, type DerivedParameterId } from "../constants/equationParameterProfiles";
import { MECHANICS_DECIMAL_PLACES, SHEAR_MODULUS_DECIMAL_PLACES } from "../constants/mechanicsDisplayConstants";
import { formatStiffnessNPerM } from "../services/StiffnessValueFormatter";

interface EquationDerivedValuesProps {
  readonly mechanics: SpringMechanics;
  readonly valueIds: readonly DerivedParameterId[];
}

/** Shows calculated quantities without presenting them as editable inputs. */
export function EquationDerivedValues(props: EquationDerivedValuesProps) {
  const rows = createRows(props.mechanics).filter((row) => props.valueIds.includes(row.id));
  return <section className="equation-derived-values"><h3>{UI_COPY.derivedProperties}</h3><dl>{rows.map(renderRow)}</dl></section>;
}

function createRows(mechanics: SpringMechanics) {
  const shearModulus = mechanics.shearModulusPa / GIGAPASCALS_TO_PASCALS;
  return [
    createRow(DERIVED_PARAMETER_IDS.shearModulus, `${UI_COPY.shearModulus}, G`, `${shearModulus.toFixed(SHEAR_MODULUS_DECIMAL_PLACES)} GPa`),
    createRow(DERIVED_PARAMETER_IDS.stiffness, `${UI_COPY.stiffness}, k`, formatStiffnessNPerM(mechanics.stiffnessNPerM)),
    createRow(DERIVED_PARAMETER_IDS.springMass, UI_COPY.springMass, formatMass(mechanics.springMassKg)),
    createRow(DERIVED_PARAMETER_IDS.effectiveMass, UI_COPY.effectiveMass, formatMass(mechanics.effectiveMassKg)),
    createRow(DERIVED_PARAMETER_IDS.staticExtension, UI_COPY.staticExtension, formatLength(mechanics.staticExtensionM)),
  ];
}

function formatMass(value: number): string {
  return `${value.toFixed(MECHANICS_DECIMAL_PLACES)} kg`;
}

function formatLength(value: number): string {
  return `${value.toFixed(MECHANICS_DECIMAL_PLACES)} m`;
}

function createRow(id: DerivedParameterId, label: string, value: string) {
  return { id, label, value };
}

function renderRow(row: ReturnType<typeof createRow>) {
  return <div key={row.id}><dt>{row.label}</dt><dd>{row.value}</dd></div>;
}
