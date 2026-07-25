import { getEquationDefinition } from "../../domain/constants/equationCatalog";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { EquationId } from "../../domain/entities/EquationDefinition";
import type { SystemOrientation } from "../../domain/entities/SystemOrientation";
import type { MouseEventHandler } from "react";
import { EquationNotation } from "./EquationNotation";

interface EquationPanelProps {
  readonly activeEquationId: EquationId;
  readonly systemTitle: string;
  readonly orientation: SystemOrientation;
  readonly isPopupBlocked: boolean;
  readonly onOpenEquations: MouseEventHandler<HTMLButtonElement>;
  readonly onOpenSymbols: MouseEventHandler<HTMLButtonElement>;
}

/** Shows the active equation and module context. */
export function EquationPanel(props: EquationPanelProps) {
  const equation = getEquationDefinition(props.activeEquationId, props.orientation);
  return (
    <section className="equation-region">
      <h2 className="simulation-page-title">{props.systemTitle}</h2>
      <button className="equation-browser-trigger" type="button" onClick={props.onOpenEquations}>{UI_COPY.equations}</button>
      {props.isPopupBlocked && <small className="external-window-error" role="alert">{UI_COPY.popupBlocked}</small>}
      <div className="equation-panel">
        <div className="equation-main">
          <button aria-label={UI_COPY.openEquationSymbols} className="equation-symbol-trigger" title={UI_COPY.openEquationSymbols} type="button" onClick={props.onOpenSymbols}><strong><EquationNotation id={equation.previewNotationId} label={equation.preview} /></strong></button>
          <small>{equation.title}</small>
        </div>
      </div>
    </section>
  );
}
