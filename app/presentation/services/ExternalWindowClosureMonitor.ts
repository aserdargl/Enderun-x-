import { EXTERNAL_WINDOW_CLOSED_CHECK_INTERVAL_MS } from "../constants/externalWindowConstants";

export interface ExternalWindowCloseTarget {
  readonly closed: boolean;
  addEventListener(type: "beforeunload", listener: () => void): void;
}

export interface ExternalWindowIntervalScheduler {
  clearInterval(intervalId: number): void;
  setInterval(callback: () => void, delay: number): number;
}

/** Notifies the owner when an external window unloads or becomes closed. */
export function monitorExternalWindowClosure(scheduler: ExternalWindowIntervalScheduler, popup: ExternalWindowCloseTarget, onClosed: () => void): void {
  let isStopped = false;
  const stop = () => {
    if (isStopped) return;
    isStopped = true;
    scheduler.clearInterval(intervalId);
    onClosed();
  };
  const intervalId = scheduler.setInterval(() => popup.closed && stop(), EXTERNAL_WINDOW_CLOSED_CHECK_INTERVAL_MS);
  popup.addEventListener("beforeunload", stop);
}

