import { RESIZE_SCALE_EPSILON } from "../constants/resizeObserverConstants";

/** Observes element sizing outside the browser's ResizeObserver delivery cycle. */
export function observeElementResize(element: HTMLElement, onResize: () => void): () => void {
  const view = element.ownerDocument.defaultView ?? window;
  let frameId = 0;
  const schedule = () => {
    view.cancelAnimationFrame(frameId);
    frameId = view.requestAnimationFrame(onResize);
  };
  const observer = new ResizeObserver(schedule);
  observer.observe(element);
  view.addEventListener("resize", schedule);
  schedule();
  return () => disconnect(observer, view, frameId, schedule);
}

/** Reuses the current scale when the measured difference is visually insignificant. */
export function getStableResizeScale(current: number, next: number): number {
  return Math.abs(current - next) < RESIZE_SCALE_EPSILON ? current : next;
}

function disconnect(observer: ResizeObserver, view: Window, frameId: number, schedule: () => void) {
  observer.disconnect();
  view.removeEventListener("resize", schedule);
  view.cancelAnimationFrame(frameId);
}
