import type { EquationDefinition } from "../../domain/entities/EquationDefinition";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { createPortal } from "react-dom";
import { EquationNotation } from "./EquationNotation";
import { EquationSymbolTable } from "./EquationSymbolTable";
import { WindowCloseButton } from "./WindowCloseButton";

interface EquationSymbolsWindowProps {
  readonly container: HTMLElement;
  readonly equation: EquationDefinition;
  readonly onClose: () => void;
}

/** Shows detailed symbol definitions for the selected equation in an external window. */
export function EquationSymbolsWindow(props: EquationSymbolsWindowProps) {
  const content = <section aria-labelledby="equation-symbols-title" className="equation-symbol-window" role="dialog">{renderHeader(props.onClose)}<div className="equation-symbol-window-content"><strong><EquationNotation id={props.equation.previewNotationId} label={props.equation.preview} /></strong><small>{props.equation.title}</small><EquationSymbolTable equation={props.equation} /></div></section>;
  return createPortal(content, props.container);
}

function renderHeader(onClose: () => void) {
  return <header className="external-window-title-row"><div><h2 id="equation-symbols-title">{UI_COPY.equationSymbolWindowTitle}</h2><p>{UI_COPY.equationSymbolWindowDescription}</p></div><WindowCloseButton ariaLabel={UI_COPY.closeEquationSymbols} onClick={onClose} /></header>;
}
