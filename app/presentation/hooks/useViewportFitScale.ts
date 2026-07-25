import { useEffect, useState, type RefObject } from "react";
import { VIEWPORT_FIT_GUTTER_PX, VIEWPORT_FIT_MAX_SCALE } from "../constants/viewportFitConstants";
import { getStableResizeScale, observeElementResize } from "../services/ElementResizeObserver";

/** Fits the complete application surface inside the browser viewport. */
export function useViewportFitScale(contentRef: RefObject<HTMLDivElement | null>): number {
  const [scale, setScale] = useState(VIEWPORT_FIT_MAX_SCALE);
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const updateScale = () => setScale((current) => getStableResizeScale(current, getFitScale(content)));
    return observeElementResize(content, updateScale);
  }, [contentRef]);
  return scale;
}

function getFitScale(content: HTMLDivElement): number {
  const gutter = VIEWPORT_FIT_GUTTER_PX * 2;
  const widthScale = (window.innerWidth - gutter) / content.scrollWidth;
  return Math.min(widthScale, VIEWPORT_FIT_MAX_SCALE);
}
