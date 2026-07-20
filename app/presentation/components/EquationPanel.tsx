import { EQUATION_TEXT, PHASE_LABEL } from "../../domain/constants/simulationConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";

/** Shows the active equation and module context. */
export function EquationPanel() {
  return (
    <section className="equation-panel">
      <div>
        <p>{UI_COPY.equationTitle}</p>
        <strong>{EQUATION_TEXT}</strong>
      </div>
      <span>{PHASE_LABEL}</span>
    </section>
  );
}

