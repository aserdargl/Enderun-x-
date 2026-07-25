import { UI_COPY } from "../../domain/constants/uiCopy";

interface BrandLockupProps {
  readonly onHome?: () => void;
}

/** Renders the Enderun brand as the primary Home action when navigation is available. */
export function BrandLockup(props: BrandLockupProps) {
  const title = props.onHome
    ? <button className="brand-home-action" type="button" onClick={props.onHome}>{UI_COPY.appName}</button>
    : UI_COPY.appName;
  return <div className="brand-lockup"><h1>{title}</h1><p className="eyebrow">{UI_COPY.appTagline}</p></div>;
}

