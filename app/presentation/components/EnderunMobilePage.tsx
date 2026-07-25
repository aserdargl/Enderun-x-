import Link from "next/link";
import { MOBILE_APP_IFRAME_PERMISSIONS, MOBILE_APP_SOURCE } from "../../domain/constants/mobileAppConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";

/** Renders the connected Enderun Mobile application in a full-height frame. */
export function EnderunMobilePage() {
  return <main className="enderun-mobile-page"><header><Link href="/">← {UI_COPY.enderunMobileBack}</Link><strong>{UI_COPY.enderunMobile}</strong><a href={MOBILE_APP_SOURCE} rel="noreferrer" target="_blank">{UI_COPY.enderunMobileOpenExternal}</a></header><iframe allow={MOBILE_APP_IFRAME_PERMISSIONS} src={MOBILE_APP_SOURCE} title={UI_COPY.enderunMobileFrameTitle} /></main>;
}

