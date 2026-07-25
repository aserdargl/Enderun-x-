"use client";

import { useEffect } from "react";
import { EXTERNAL_WINDOW_READY_EVENT, EXTERNAL_WINDOW_ROOT_ID } from "../presentation/constants/externalWindowConstants";
import { loadMathLive } from "../presentation/services/MathLiveLoader";

/** Provides a same-origin popup document with its own registered UI elements. */
export default function ExternalWindowPage() {
  useEffect(initializeExternalWindow, []);
  return <main id={EXTERNAL_WINDOW_ROOT_ID} />;
}

function initializeExternalWindow(): () => void {
  document.body.classList.add("external-window-body");
  void announceWhenReady();
  return () => document.body.classList.remove("external-window-body");
}

async function announceWhenReady(): Promise<void> {
  await loadMathLive();
  window.dispatchEvent(new Event(EXTERNAL_WINDOW_READY_EVENT));
}

