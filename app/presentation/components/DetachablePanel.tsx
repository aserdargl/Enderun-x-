"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { ExternalWindowVariant } from "../constants/externalWindowConstants";
import { useExternalWindow } from "../hooks/useExternalWindow";
import { ExternalWindowHandle } from "./ExternalWindowHandle";

interface DetachablePanelProps {
  readonly children: ReactNode;
  readonly floatLabel: string;
  readonly title: string;
  readonly variant: ExternalWindowVariant;
}

/** Moves a panel into a synchronized external browser window. */
export function DetachablePanel(props: DetachablePanelProps) {
  const panel = useExternalWindow(props.title, props.variant);
  if (panel.container) return createPortal(props.children, panel.container);
  return <div className={`detachable-panel-shell ${props.variant}`}>{props.children}<ExternalWindowHandle label={props.floatLabel} onClick={panel.open} />{panel.isBlocked && <small className="external-window-error" role="alert">{UI_COPY.popupBlocked}</small>}</div>;
}
