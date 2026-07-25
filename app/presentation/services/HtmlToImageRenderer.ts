import { failure, success, type Result } from "../../shared/Result";
import { IMAGE_EXPORT, SVG_EXPORT_STYLE_PROPERTIES } from "../constants/imageExportConstants";
import type { IImageRenderer } from "./IImageRenderer";

export class HtmlToImageRenderer implements IImageRenderer {
  /** Converts one rendered HTML element into a high-resolution PNG data URL. */
  public async render(element: HTMLElement): Promise<Result<string>> {
    const restoreStyles = inlineSvgStyles(element);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(element, {
        backgroundColor: IMAGE_EXPORT.backgroundColor,
        pixelRatio: IMAGE_EXPORT.pixelRatio,
      });
      return success(dataUrl);
    } catch (error) {
      return failure(error instanceof Error ? error.message : String(error));
    } finally {
      restoreStyles();
    }
  }
}

function inlineSvgStyles(root: HTMLElement): () => void {
  const originalStyles = new Map<Element, string | null>();
  const elements = root.querySelectorAll("svg, svg *");
  elements.forEach((element) => applyComputedStyle(element, originalStyles));
  return () => elements.forEach((element) => restoreStyle(element, originalStyles));
}

function applyComputedStyle(element: Element, originalStyles: Map<Element, string | null>): void {
  originalStyles.set(element, element.getAttribute("style"));
  const computedStyle = element.ownerDocument.defaultView?.getComputedStyle(element);
  if (!computedStyle) return;
  SVG_EXPORT_STYLE_PROPERTIES.forEach((property) => setStyleProperty(element, property, computedStyle));
}

function setStyleProperty(element: Element, property: string, computedStyle: CSSStyleDeclaration): void {
  const value = computedStyle.getPropertyValue(property);
  if (value) (element as SVGElement).style.setProperty(property, value);
}

function restoreStyle(element: Element, originalStyles: Map<Element, string | null>): void {
  const originalStyle = originalStyles.get(element);
  if (originalStyle === null) element.removeAttribute("style");
  else if (originalStyle !== undefined) element.setAttribute("style", originalStyle);
}
