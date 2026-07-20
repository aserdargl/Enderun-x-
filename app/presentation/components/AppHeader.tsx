import { UI_COPY } from "../../domain/constants/uiCopy";

/** Renders the product header. */
export function AppHeader() {
  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">{UI_COPY.appTagline}</p>
        <h1>{UI_COPY.appName}</h1>
        <p className="module-summary">{UI_COPY.moduleTitle}</p>
      </div>
      <div className="header-actions">
        <button type="button">{UI_COPY.exportAction}</button>
      </div>
    </header>
  );
}
