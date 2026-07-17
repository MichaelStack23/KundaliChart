import html2pdf from "html2pdf.js";

export type ReportPdfOptions = {
  filename?: string;
  marginMm?: number | [number, number] | [number, number, number, number];
  canvasScale?: number;
  imageType?: "jpeg" | "png" | "webp";
  imageQuality?: number;
};

type Html2PdfReportOptions = {
  margin: number | [number, number] | [number, number, number, number];
  filename: string;
  image: {
    type: "jpeg" | "png" | "webp";
    quality: number;
  };
  html2canvas: {
    scale: number;
    useCORS: boolean;
    backgroundColor: string;
    logging: boolean;
    scrollX: number;
    scrollY: number;
  };
  jsPDF: {
    unit: string;
    format: string;
    orientation: "portrait" | "landscape";
  };
  pagebreak: {
    mode: Array<"css" | "legacy">;
    avoid: string[];
  };
};

/**
 * Exports one prepared report root with html2pdf.js.
 * Chart components inside the root should already be flattened PNG <img> elements.
 */
export async function exportElementToPdf(
  element: HTMLElement,
  {
    filename = "kundli-report.pdf",
    marginMm = 0,
    canvasScale = 2,
    imageType = "jpeg",
    imageQuality = 0.98,
  }: ReportPdfOptions = {},
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const images = Array.from(element.querySelectorAll("img"));
  await Promise.all(
    images.map(
      (image) =>
        new Promise<void>((resolve, reject) => {
          if (image.complete && image.naturalWidth > 0) {
            resolve();
            return;
          }

          const onLoad = () => {
            cleanup();
            resolve();
          };
          const onError = () => {
            cleanup();
            reject(new Error(`Unable to load report image: ${image.alt || image.src}`));
          };
          const cleanup = () => {
            image.removeEventListener("load", onLoad);
            image.removeEventListener("error", onError);
          };

          image.addEventListener("load", onLoad, { once: true });
          image.addEventListener("error", onError, { once: true });
        }),
    ),
  );

  // Keep this as a named variable: html2pdf's bundled declarations currently omit
  // `pagebreak`, but the runtime supports it. A structurally compatible variable
  // can include the extra runtime option without weakening the rest of the types.
  const pdfOptions: Html2PdfReportOptions = {
    margin: marginMm,
    filename,
    image: {
      type: imageType,
      quality: imageQuality,
    },
    html2canvas: {
      scale: canvasScale,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
      scrollX: 0,
      scrollY: 0,
    },
    jsPDF: {
      unit: "mm",
      format: "a4",
      orientation: "portrait",
    },
    pagebreak: {
      mode: ["css", "legacy"],
      avoid: [
        ".kundliReportChartCard",
        ".northChartImageOutput",
        ".northChartReportBlock",
      ],
    },
  };

  element.classList.add("kundliReportPdfCapture");
  try {
    await html2pdf().set(pdfOptions).from(element).save();
  } finally {
    element.classList.remove("kundliReportPdfCapture");
  }
}
