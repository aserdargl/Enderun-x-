import { useEffect } from "react";
import { FORCE_MOTION_ANIMATION } from "../constants/forceMotionConstants";

/** Advances force-motion state against the browser animation clock. */
export function useForceMotionAnimation(isRunning: boolean, onAdvance: (deltaTime: number) => void) {
  useEffect(() => {
    if (!isRunning) return;
    let frameId = 0;
    let previousTime = performance.now();
    const animate = (time: number) => {
      const deltaTime = getDeltaTime(time, previousTime);
      previousTime = time;
      onAdvance(deltaTime);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [isRunning, onAdvance]);
}

function getDeltaTime(time: number, previousTime: number): number {
  const elapsed = (time - previousTime) / FORCE_MOTION_ANIMATION.millisecondsPerSecond;
  return Math.min(elapsed, FORCE_MOTION_ANIMATION.maximumDeltaTime);
}
