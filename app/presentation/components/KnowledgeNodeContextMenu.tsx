"use client";

import { useEffect } from "react";
import { UI_COPY } from "../../domain/constants/uiCopy";

interface KnowledgeNodeContextMenuProps {
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly onClose: () => void;
  readonly onOpen: () => void;
}

/** Renders the contextual action menu for a knowledge-network node. */
export function KnowledgeNodeContextMenu(props: KnowledgeNodeContextMenuProps) {
  useEscapeToClose(props.onClose);
  const position = { left: props.x, top: props.y };
  return <div className="knowledge-node-menu-layer" onClick={props.onClose}><div aria-label={props.label} className="knowledge-node-menu" role="menu" style={position} onClick={stopPropagation}><button autoFocus role="menuitem" type="button" onClick={props.onOpen}>{UI_COPY.knowledgeNetworkOpen}</button></div></div>;
}

function useEscapeToClose(onClose: () => void): void {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);
}

function stopPropagation(event: React.MouseEvent): void {
  event.stopPropagation();
}
