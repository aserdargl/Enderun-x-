import { useEffect, useState, type RefObject } from "react";
import {
  MOTION_SCENE_DEFAULT_SCALE,
  MOTION_SCENE_HEIGHT_PX,
  MOTION_SCENE_WIDTH_PX,
} from "../constants/motionSceneConstants";
import { getStableResizeScale, observeElementResize } from "../services/ElementResizeObserver";

/** Tracks a uniform scene scale that fits inside the motion viewport. */
export function useMotionSceneScale(viewportRef: RefObject<HTMLDivElement | null>): number {
  const [scale, setScale] = useState(MOTION_SCENE_DEFAULT_SCALE);
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const updateScale = () => setScale((current) => getStableResizeScale(current, getFittedScale(viewport)));
    return observeElementResize(viewport, updateScale);
  }, [viewportRef]);
  return scale;
}

function getFittedScale(viewport: HTMLDivElement): number {
  const horizontalScale = viewport.clientWidth / MOTION_SCENE_WIDTH_PX;
  const verticalScale = viewport.clientHeight / MOTION_SCENE_HEIGHT_PX;
  return Math.min(horizontalScale, verticalScale) || MOTION_SCENE_DEFAULT_SCALE;
}
