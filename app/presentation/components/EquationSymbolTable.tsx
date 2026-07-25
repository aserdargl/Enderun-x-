import { getEquationSymbols } from "../../domain/constants/equationSymbolCatalog";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { EquationDefinition } from "../../domain/entities/EquationDefinition";
import type { EquationSymbolDefinition } from "../../domain/entities/EquationSymbolDefinition";

interface EquationSymbolTableProps {
  readonly equation: EquationDefinition;
}

/** Lists the meanings and SI units of every symbol used by an equation. */
export function EquationSymbolTable(props: EquationSymbolTableProps) {
  return <table className="equation-symbol-table"><thead><tr><th>{UI_COPY.equationSymbolNotation}</th><th>{UI_COPY.equationSymbolMeaning}</th><th>{UI_COPY.equationSymbolUnit}</th></tr></thead><tbody>{getEquationSymbols(props.equation).map(renderSymbol)}</tbody></table>;
}

function renderSymbol(symbol: EquationSymbolDefinition) {
  return <tr key={symbol.id}><td><code>{symbol.symbol}</code></td><td>{symbol.meaning}</td><td>{symbol.unit}</td></tr>;
}
