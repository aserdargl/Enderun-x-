import type { ReactNode } from "react";
import type { VectorExplorerActions } from "../hooks/useVectorExplorerState";
import { VectorDetachedInputWindow } from "./VectorDetachedInputWindow";

interface VectorInputShellProps {
  readonly actions: VectorExplorerActions;
  readonly children: ReactNode;
  readonly index: number;
}

/** Keeps one vector group and its external window mounted across notation changes. */
export function VectorInputShell(props: VectorInputShellProps) {
  return <div className={`vector-input-shell vector-${props.index}`}>{props.children}<VectorDetachedInputWindow actions={props.actions} index={props.index} /></div>;
}

