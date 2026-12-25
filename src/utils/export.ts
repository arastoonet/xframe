import { toBlob, toCanvas, toJpeg, toPng } from "html-to-image";
import { ExportFormat, ExportScale } from "@/types/tweet";

/**
 * Ensures all web fonts are completely loaded before snapshotting DOM nodes,
 * preventing broken Persian ligatures or fallback font flashes.
 */
async function waitForAssets(node: HTMLElement): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const images = Array.from(node.querySelectorAll("img"));
  await Promise.all(
    images.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
        setTimeout(done, 3000);
      });
    })
  );

  // One animation frame settle for crisp layout measurements
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
}

export interface ExportOptions {
  node: HTMLElement;
  scale: ExportScale;
  format: ExportFormat;
  fileName?: string;
  transparent?: boolean;
}

export async function downloadTweetImage({
  node,
  scale,
  format,
  fileName = "xframe-tweet",
  transparent = false,
}: ExportOptions): Promise<void> {
  await waitForAssets(node);

  const commonOptions = {
    pixelRatio: scale,
    cacheBust: true,
    skipFonts: false,
    quality: 0.96,
    backgroundColor:
      format === "jpeg" ? "#ffffff" : transparent ? undefined : undefined,
  };

  let dataUrl: string;
  if (format === "webp") {
    const canvas = await toCanvas(node, {
      pixelRatio: scale,
      cacheBust: true,
      skipFonts: false,
      backgroundColor: transparent ? undefined : undefined,
    });
    // Low-size crisp WebP compression (0.82)
    dataUrl = canvas.toDataURL("image/webp", 0.82);
  } else if (format === "jpeg") {
    dataUrl = await toJpeg(node, commonOptions);
  } else {
    dataUrl = await toPng(node, commonOptions);
  }

  const link = document.createElement("a");
  link.download = `${fileName}-${scale}x.${format}`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function copyTweetImageToClipboard(
  node: HTMLElement,
  scale: ExportScale
): Promise<void> {
  await waitForAssets(node);

  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof ClipboardItem === "undefined"
  ) {
    throw new Error("مرورگر شما از کپی مستقیم تصویر پشتیبانی نمی‌کند.");
  }

  const blob = await toBlob(node, {
    pixelRatio: scale,
    cacheBust: true,
    skipFonts: false,
  });

  if (!blob) {
    throw new Error("تولید تصویر ناموفق بود.");
  }

  await navigator.clipboard.write([
    new ClipboardItem({
      "image/png": blob,
    }),
  ]);
}
