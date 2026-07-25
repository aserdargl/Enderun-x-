import { MOBILE_APP_SOURCE } from "../../domain/constants/mobileAppConstants";
import { UI_COPY, UI_LANGUAGES, type UiLanguage } from "../../domain/constants/uiCopy";
import { BrandLockup } from "./BrandLockup";
import { HeaderContext } from "./HeaderContext";

interface AppHeaderProps {
  readonly contextLabels?: readonly string[];
  readonly language: UiLanguage;
  readonly onHome?: () => void;
  readonly onLanguageChange: (language: UiLanguage) => void;
  readonly onExport?: () => void;
  readonly isExporting?: boolean;
  readonly exportError?: string | null;
  readonly showExportAction?: boolean;
}

/** Renders the product header. */
export function AppHeader(props: AppHeaderProps) {
  const showExportAction = props.showExportAction !== false;
  return (
    <header className="app-header">
      <div className="header-primary">
        <BrandLockup onHome={props.onHome} />
        <HeaderContext labels={props.contextLabels} />
      </div>
      <div className={`header-actions${showExportAction ? "" : " without-export"}`}>
        {showExportAction && <button disabled={props.isExporting} type="button" onClick={props.onExport}>{props.isExporting ? UI_COPY.exportingAction : UI_COPY.exportAction}</button>}
        <a aria-label={UI_COPY.enderunMobileOpenExternal} className="mobile-app-action" href={MOBILE_APP_SOURCE} rel="noreferrer" target="_blank" title={UI_COPY.enderunMobile}><span aria-hidden="true" /></a>
        <div aria-label={UI_COPY.languageSelector} className="language-selector" role="group">
          <button aria-label={UI_COPY.englishLanguage} aria-pressed={props.language === UI_LANGUAGES.english} type="button" onClick={() => props.onLanguageChange(UI_LANGUAGES.english)}>EN</button>
          <button aria-label={UI_COPY.turkishLanguage} aria-pressed={props.language === UI_LANGUAGES.turkish} type="button" onClick={() => props.onLanguageChange(UI_LANGUAGES.turkish)}>TR</button>
        </div>
        {props.exportError && <small className="export-error" role="alert">{UI_COPY.exportFailed}</small>}
      </div>
    </header>
  );
}
