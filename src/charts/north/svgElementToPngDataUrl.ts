export type SvgToPngOptions = {
  width?: number;
  height?: number;
  /** Export density. 2 is the default; 3 is useful for print-heavy reports. */
  scale?: number;
  /** Pass null for a transparent PNG. */
  backgroundColor?: string | null;
  /** Wait for web fonts before serializing the SVG. Defaults to true. */
  waitForFonts?: boolean;
};

const SVG_STYLE_PROPERTIES = [
  "color",
  "fill",
  "fill-opacity",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-linecap",
  "stroke-linejoin",
  "font-family",
  "font-size",
  "font-style",
  "font-weight",
  "letter-spacing",
  "text-anchor",
  "dominant-baseline",
  "opacity",
  "paint-order",
  "shape-rendering",
  "text-rendering",
  "visibility",
] as const;

function positiveFinite(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function resolveSvgSize(svgElement: SVGSVGElement) {
  const viewBox = svgElement.viewBox.baseVal;
  const widthAttribute = svgElement.width.baseVal.value;
  const heightAttribute = svgElement.height.baseVal.value;

  const width =
    (positiveFinite(viewBox.width) && viewBox.width) ||
    (positiveFinite(widthAttribute) && widthAttribute) ||
    svgElement.clientWidth;
  const height =
    (positiveFinite(viewBox.height) && viewBox.height) ||
    (positiveFinite(heightAttribute) && heightAttribute) ||
    svgElement.clientHeight;

  if (!positiveFinite(width) || !positiveFinite(height)) {
    throw new Error("Unable to determine a valid SVG export size.");
  }

  return { width, height };
}

function inlineComputedSvgStyles(sourceSvg: SVGSVGElement, clonedSvg: SVGSVGElement) {
  const sourceNodes = [sourceSvg, ...Array.from(sourceSvg.querySelectorAll<SVGElement>("*"))];
  const clonedNodes = [clonedSvg, ...Array.from(clonedSvg.querySelectorAll<SVGElement>("*"))];

  sourceNodes.forEach((sourceNode, index) => {
    const clonedNode = clonedNodes[index];
    if (!clonedNode) return;

    const computedStyle = window.getComputedStyle(sourceNode);
    SVG_STYLE_PROPERTIES.forEach((property) => {
      const value = computedStyle.getPropertyValue(property);
      if (value) clonedNode.style.setProperty(property, value);
    });
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to load the serialized SVG image."));
    image.src = src;
  });
}

function nextAnimationFrame() {
  return new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });
}

/** Converts the rendered chart SVG into a self-contained PNG data URL. */
export async function svgElementToPngDataUrl(
  svgElement: SVGSVGElement,
  options: SvgToPngOptions = {},
): Promise<string> {
  const intrinsicSize = resolveSvgSize(svgElement);
  const width = positiveFinite(options.width) ? options.width : intrinsicSize.width;
  const height = positiveFinite(options.height) ? options.height : intrinsicSize.height;
  const scale = positiveFinite(options.scale) ? options.scale : 2;
  const backgroundColor = options.backgroundColor === undefined ? "#ffffff" : options.backgroundColor;
  const waitForFonts = options.waitForFonts !== false;

  if (waitForFonts && "fonts" in document) {
    await document.fonts.ready;
  }

  // Let the browser apply the final font metrics/layout before cloning.
  await nextAnimationFrame();

  const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement;
  clonedSvg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clonedSvg.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  clonedSvg.setAttribute("width", String(width));
  clonedSvg.setAttribute("height", String(height));
  clonedSvg.setAttribute("viewBox", svgElement.getAttribute("viewBox") ?? `0 0 ${width} ${height}`);

  // The chart already uses presentation attributes for critical styling. This
  // additional computed-style copy protects export when callers add CSS.
  inlineComputedSvgStyles(svgElement, clonedSvg);

  const svgMarkup = new XMLSerializer().serializeToString(clonedSvg);
  const svgBlob = new Blob([svgMarkup], {
    type: "image/svg+xml;charset=utf-8",
  });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const image = await loadImage(svgUrl);
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Unable to create a Canvas 2D context.");
    }

    context.setTransform(scale, 0, 0, scale, 0, 0);

    if (backgroundColor !== null) {
      context.fillStyle = backgroundColor;
      context.fillRect(0, 0, width, height);
    }

    context.drawImage(image, 0, 0, width, height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
