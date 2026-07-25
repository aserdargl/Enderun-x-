import { UI_COPY } from "../../domain/constants/uiCopy";

interface HeaderContextProps {
  readonly labels?: readonly string[];
}

/** Renders the current learning path beside the Enderun brand. */
export function HeaderContext(props: HeaderContextProps) {
  if (!props.labels?.length) return null;
  return <div aria-label={UI_COPY.currentLearningPath} className="header-context-path">{props.labels.map(renderLabel)}</div>;
}

function renderLabel(label: string) {
  return <span key={label}>{label}</span>;
}
