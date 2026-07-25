import type { MouseEventHandler } from "react";

interface ExternalWindowHandleProps {
  readonly label: string;
  readonly onClick: MouseEventHandler<HTMLButtonElement>;
}

/** Shows the shared corner handle for opening content in an external window. */
export function ExternalWindowHandle(props: ExternalWindowHandleProps) {
  return <button aria-label={props.label} className="external-window-handle" type="button" onClick={props.onClick} />;
}

