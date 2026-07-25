import Link from "next/link";
import { MOBILE_APP_ROUTE } from "../../domain/constants/mobileAppConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";

/** Renders the home-screen entry point for Enderun Mobile. */
export function EnderunMobileLauncher() {
  return <Link className="enderun-mobile-launcher" href={MOBILE_APP_ROUTE}><span><strong>{UI_COPY.enderunMobile}</strong><small>{UI_COPY.enderunMobileDescription}</small></span><b aria-hidden="true">→</b></Link>;
}

