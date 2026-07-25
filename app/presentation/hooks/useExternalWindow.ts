"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEventHandler, MutableRefObject } from "react";
import {
  EXTERNAL_WINDOW_CLOSE_KEY,
  EXTERNAL_WINDOW_CONFIGS,
  EXTERNAL_WINDOW_INSTANCE_SEPARATOR,
  EXTERNAL_WINDOW_PAGE_PATH,
  EXTERNAL_WINDOW_POSITION_OFFSET_PX,
  EXTERNAL_WINDOW_READY_EVENT,
  EXTERNAL_WINDOW_RESIZE_SAVE_DELAY_MS,
  EXTERNAL_WINDOW_ROOT_ID,
  type ExternalWindowVariant,
} from "../constants/externalWindowConstants";
import type { ExternalWindowSize } from "../models/ExternalWindowSize";
import { monitorExternalWindowClosure } from "../services/ExternalWindowClosureMonitor";
import { ExternalWindowSizeStorage } from "../services/ExternalWindowSizeStorage";

type PopupReference = MutableRefObject<Window | null>;
type ContainerSetter = (value: HTMLElement | null) => void;

export interface ExternalWindowState {
  readonly close: () => void;
  readonly container: HTMLElement | null;
  readonly isBlocked: boolean;
  readonly open: MouseEventHandler<HTMLElement>;
}

/** Opens synchronized React content in a movable external browser window. */
export function useExternalWindow(title: string, variant: ExternalWindowVariant, instanceKey = ""): ExternalWindowState {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const [isBlocked, setBlocked] = useState(false);
  const popupRef = useRef<Window | null>(null);
  const close = () => closePopup(popupRef, setContainer);
  useEffect(() => close, []);
  const open: MouseEventHandler<HTMLElement> = (event) => openPopup(event.currentTarget, title, variant, instanceKey, popupRef, setContainer, setBlocked);
  return { close, container, isBlocked, open };
}

function openPopup(source: HTMLElement, title: string, variant: ExternalWindowVariant, instanceKey: string, popupRef: PopupReference, setContainer: ContainerSetter, setBlocked: (value: boolean) => void) {
  if (focusExistingPopup(popupRef.current)) return;
  const bounds = source.parentElement?.getBoundingClientRect();
  if (!bounds) return;
  const windowName = createWindowName(variant, instanceKey);
  const sizes = new ExternalWindowSizeStorage(window.localStorage);
  const size = getWindowSize(bounds, variant, windowName, sizes);
  const popup = window.open(EXTERNAL_WINDOW_PAGE_PATH, windowName, createWindowFeatures(bounds, size));
  if (!popup) return setBlocked(true);
  connectPopup(popup, title, variant, setContainer);
  registerPopup(popup, windowName, sizes, popupRef, setContainer);
  setBlocked(false);
}

function registerPopup(popup: Window, windowName: string, sizes: ExternalWindowSizeStorage, popupRef: PopupReference, setContainer: ContainerSetter): void {
  popupRef.current = popup;
  trackWindowSize(popup, windowName, sizes);
  monitorPopupClosure(popup, popupRef, setContainer);
  popup.addEventListener("keydown", (event) => event.key === EXTERNAL_WINDOW_CLOSE_KEY && closePopup(popupRef, setContainer));
}

function monitorPopupClosure(popup: Window, popupRef: PopupReference, setContainer: ContainerSetter): void {
  const handleClose = () => {
    handlePopupClosed(popup, popupRef, setContainer);
  };
  monitorExternalWindowClosure(window, popup, handleClose);
}

function connectPopup(popup: Window, title: string, variant: ExternalWindowVariant, setContainer: ContainerSetter): void {
  let isConnected = false;
  const connect = () => {
    if (isConnected) return;
    const container = preparePopup(popup, title, variant);
    if (!container) return;
    isConnected = true;
    setContainer(container);
  };
  popup.addEventListener(EXTERNAL_WINDOW_READY_EVENT, connect, { once: true });
  if (popup.customElements.get("math-field")) connect();
}

function createWindowName(variant: ExternalWindowVariant, instanceKey: string): string {
  const baseName = EXTERNAL_WINDOW_CONFIGS[variant].name;
  return instanceKey ? `${baseName}${EXTERNAL_WINDOW_INSTANCE_SEPARATOR}${instanceKey}` : baseName;
}

function preparePopup(popup: Window, title: string, variant: ExternalWindowVariant): HTMLElement | null {
  const root = popup.document.getElementById(EXTERNAL_WINDOW_ROOT_ID);
  if (!root) return null;
  popup.document.title = title;
  popup.document.documentElement.className = document.documentElement.className;
  popup.document.body.className = `${document.body.className} external-window-body`.trim();
  root.className = `external-window-root ${variant}`;
  return root;
}

function getWindowSize(bounds: DOMRect, variant: ExternalWindowVariant, windowName: string, sizes: ExternalWindowSizeStorage): ExternalWindowSize {
  const stored = sizes.load(windowName);
  const config = EXTERNAL_WINDOW_CONFIGS[variant];
  const fallback = { width: config.initialWidth, height: Math.max(Math.round(bounds.height), config.initialHeight) };
  const requested = stored.isSuccess && stored.value ? stored.value : fallback;
  return { width: Math.min(requested.width, window.screen.availWidth), height: Math.min(requested.height, window.screen.availHeight) };
}

function createWindowFeatures(bounds: DOMRect, size: ExternalWindowSize): string {
  const desiredLeft = Math.round(window.screenX + bounds.left + EXTERNAL_WINDOW_POSITION_OFFSET_PX);
  const desiredTop = Math.round(window.screenY + bounds.top + EXTERNAL_WINDOW_POSITION_OFFSET_PX);
  const left = clampPosition(desiredLeft, window.screen.availLeft, window.screen.availWidth, size.width);
  const top = clampPosition(desiredTop, window.screen.availTop, window.screen.availHeight, size.height);
  return `popup=yes,resizable=yes,scrollbars=yes,width=${size.width},height=${size.height},left=${left},top=${top}`;
}

function clampPosition(value: number, start: number, extent: number, size: number): number {
  return Math.max(start, Math.min(value, start + extent - size));
}

function trackWindowSize(popup: Window, windowName: string, sizes: ExternalWindowSizeStorage): void {
  let timeoutId: number | null = null;
  let latestSize = readWindowSize(popup);
  const save = () => sizes.save(windowName, latestSize);
  const schedule = () => {
    latestSize = readWindowSize(popup, latestSize);
    if (timeoutId !== null) popup.clearTimeout(timeoutId);
    timeoutId = popup.setTimeout(save, EXTERNAL_WINDOW_RESIZE_SAVE_DELAY_MS);
  };
  popup.addEventListener("resize", schedule);
  popup.addEventListener("beforeunload", save);
  popup.addEventListener("pagehide", save);
}

function readWindowSize(popup: Window, fallback?: ExternalWindowSize): ExternalWindowSize {
  const size = { width: popup.outerWidth, height: popup.outerHeight };
  return isValidWindowSize(size) ? size : fallback ?? { width: popup.innerWidth, height: popup.innerHeight };
}

function isValidWindowSize(size: ExternalWindowSize): boolean {
  return Number.isFinite(size.width) && Number.isFinite(size.height) && size.width > 0 && size.height > 0;
}

function focusExistingPopup(popup: Window | null): boolean {
  if (!popup || popup.closed) return false;
  popup.focus();
  return true;
}

function handlePopupClosed(popup: Window, popupRef: PopupReference, setContainer: ContainerSetter): void {
  if (popupRef.current !== popup) return;
  popupRef.current = null;
  setContainer(null);
}

function closePopup(popupRef: PopupReference, setContainer: ContainerSetter): void {
  const popup = popupRef.current;
  popupRef.current = null;
  setContainer(null);
  if (popup && !popup.closed) popup.close();
}
