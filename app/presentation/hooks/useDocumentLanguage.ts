import { useEffect } from "react";
import type { UiLanguage } from "../../domain/constants/uiCopy";

/** Synchronizes the selected UI language with the document root. */
export function useDocumentLanguage(language: UiLanguage): void {
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
}

