"use client";

import { useRef, type ReactNode } from "react";
import { VIEWPORT_DESIGN_WIDTH_PX } from "../constants/viewportFitConstants";
import { useViewportFitScale } from "../hooks/useViewportFitScale";

interface ViewportFitProps {
  readonly children: ReactNode;
}

/** Scales one complete application surface to remain inside the viewport. */
export function ViewportFit(props: ViewportFitProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const scale = useViewportFitScale(contentRef);
  return <div className="viewport-fit"><div className="viewport-fit-content" ref={contentRef} style={{ transform: `scale(${scale})`, width: VIEWPORT_DESIGN_WIDTH_PX }}>{props.children}</div></div>;
}

