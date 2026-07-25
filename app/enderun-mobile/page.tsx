import { permanentRedirect } from "next/navigation";
import { MOBILE_APP_SOURCE } from "../domain/constants/mobileAppConstants";

/** Redirects legacy Enderun Mobile links to the canonical external application. */
export default function EnderunMobileLegacyRoute(): never {
  permanentRedirect(MOBILE_APP_SOURCE);
}

