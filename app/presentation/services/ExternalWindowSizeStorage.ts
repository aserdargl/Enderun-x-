import { failure, success, type Result } from "../../shared/Result";
import {
  EXTERNAL_WINDOW_SIZE_SEPARATOR,
  EXTERNAL_WINDOW_SIZE_STORAGE_ERROR,
  EXTERNAL_WINDOW_SIZE_STORAGE_PREFIX,
} from "../constants/externalWindowConstants";
import type { ExternalWindowSize } from "../models/ExternalWindowSize";

export class ExternalWindowSizeStorage {
  constructor(private readonly storage: Storage) {}

  /** Loads the last valid outer dimensions stored for one external window. */
  public load(windowName: string): Result<ExternalWindowSize | null> {
    try {
      const value = this.storage.getItem(createKey(windowName));
      return success(value ? parseSize(value) : null);
    } catch {
      return failure(EXTERNAL_WINDOW_SIZE_STORAGE_ERROR);
    }
  }

  /** Stores the latest outer dimensions for one external window. */
  public save(windowName: string, size: ExternalWindowSize): Result<void> {
    if (!isValidSize(size.width, size.height)) return failure(EXTERNAL_WINDOW_SIZE_STORAGE_ERROR);
    try {
      this.storage.setItem(createKey(windowName), serializeSize(size));
      return success(undefined);
    } catch {
      return failure(EXTERNAL_WINDOW_SIZE_STORAGE_ERROR);
    }
  }
}

function createKey(windowName: string): string {
  return `${EXTERNAL_WINDOW_SIZE_STORAGE_PREFIX}${windowName}`;
}

function parseSize(value: string): ExternalWindowSize | null {
  const [widthText, heightText] = value.split(EXTERNAL_WINDOW_SIZE_SEPARATOR);
  const width = Number(widthText);
  const height = Number(heightText);
  return isValidSize(width, height) ? { width, height } : null;
}

function serializeSize(size: ExternalWindowSize): string {
  return `${Math.round(size.width)}${EXTERNAL_WINDOW_SIZE_SEPARATOR}${Math.round(size.height)}`;
}

function isValidSize(width: number, height: number): boolean {
  return Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0;
}
