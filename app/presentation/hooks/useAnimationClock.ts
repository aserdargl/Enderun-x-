import { useEffect } from "react";
import { ANIMATION_INTERVAL_MS } from "../../domain/constants/simulationConstants";
import type { SimulationSample } from "../../domain/entities/SimulationSample";

/** Advances the simulation frame while animation is enabled. */
export function useAnimationClock(samples: SimulationSample[], setFrameIndex: (value: (current: number) => number) => void, isEnabled: boolean): void {
  useEffect(() => createAnimationEffect(samples, setFrameIndex, isEnabled), [samples, setFrameIndex, isEnabled]);
}

function createAnimationEffect(samples: SimulationSample[], setFrameIndex: (value: (current: number) => number) => void, isEnabled: boolean) {
  setFrameIndex(() => 0);
  if (!isEnabled || samples.length === 0) return;
  const timerId = window.setInterval(() => setFrameIndex((current) => getNextFrame(current, samples.length)), ANIMATION_INTERVAL_MS);
  return () => window.clearInterval(timerId);
}

function getNextFrame(current: number, sampleCount: number): number {
  return Math.min(current + 1, Math.max(sampleCount - 1, 0));
}

