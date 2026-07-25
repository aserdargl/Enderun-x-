import { UI_COPY } from "../../domain/constants/uiCopy";
import type { EquationDefinition } from "../../domain/entities/EquationDefinition";
import { EquationSymbolTable } from "./EquationSymbolTable";

interface EquationSymbolListProps {
  readonly equation: EquationDefinition;
}

/** Shows an equation's symbol glossary in a collapsed disclosure. */
export function EquationSymbolList(props: EquationSymbolListProps) {
  return <details className="equation-symbols"><summary>{UI_COPY.equationSymbols}</summary><EquationSymbolTable equation={props.equation} /></details>;
}
