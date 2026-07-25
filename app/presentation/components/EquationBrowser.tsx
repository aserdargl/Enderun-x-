import { getEquationCatalog } from "../../domain/constants/equationCatalog";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { EquationDefinition, EquationId } from "../../domain/entities/EquationDefinition";
import type { SystemOrientation } from "../../domain/entities/SystemOrientation";
import { createPortal } from "react-dom";
import { WindowCloseButton } from "./WindowCloseButton";
import { EquationNotation } from "./EquationNotation";
import { EquationSymbolList } from "./EquationSymbolList";

interface EquationBrowserProps {
  readonly activeEquationId: EquationId;
  readonly container: HTMLElement;
  readonly orientation: SystemOrientation;
  readonly onClose: () => void;
  readonly onSelect: (id: EquationId) => void;
}

/** Presents the related equations and lets the user choose the main equation. */
export function EquationBrowser(props: EquationBrowserProps) {
  const equations = getEquationCatalog(props.orientation);
  const content = <section aria-labelledby="equations-title" className="equation-dialog" role="dialog">{renderHeader(props.onClose)}<div className="equation-options">{equations.map((equation) => renderOption(equation, props))}</div></section>;
  return createPortal(content, props.container);
}

function renderHeader(onClose: () => void) {
  return <header className="equation-dialog-header"><div><p>{UI_COPY.equationDialogEyebrow}</p><h2 id="equations-title">{UI_COPY.equations}</h2><span>{UI_COPY.equationDialogDescription}</span></div><WindowCloseButton ariaLabel={UI_COPY.closeEquations} onClick={onClose} /></header>;
}

function renderOption(equation: EquationDefinition, props: EquationBrowserProps) {
  const isSelected = equation.id === props.activeEquationId;
  return <article className={`equation-option${isSelected ? " is-selected" : ""}`} data-equation-id={equation.id} key={equation.id}><button aria-pressed={isSelected} className="equation-option-select" type="button" onClick={() => props.onSelect(equation.id)}><span className="equation-option-heading"><b>{equation.title}</b><em>{isSelected ? UI_COPY.selectedEquation : UI_COPY.showEquation}</em></span><small>{equation.description}</small><strong><EquationNotation id={equation.previewNotationId} label={equation.preview} /></strong><span className="equation-detail-lines">{equation.lines.map(renderLine)}</span></button><EquationSymbolList equation={equation} /></article>;
}

function renderLine(line: EquationDefinition["lines"][number]) {
  return <span className="equation-detail-line" key={line.label}><span>{line.label}</span><code><EquationNotation id={line.notationId} label={line.expression} /></code></span>;
}
