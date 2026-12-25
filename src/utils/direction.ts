import { TextDirectionMode } from "@/types/tweet";

// Matches Persian/Arabic Unicode script characters
const RTL_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const LTR_CHAR_REGEX = /[A-Za-z]/g;

/**
 * Detects whether a text block is predominantly RTL (Persian/Arabic) or LTR.
 */
export function detectTextDirection(text: string): "rtl" | "ltr" {
  const rtlMatches = text.match(RTL_CHAR_REGEX)?.length ?? 0;
  const ltrMatches = text.match(LTR_CHAR_REGEX)?.length ?? 0;
  if (rtlMatches === 0 && ltrMatches === 0) {
    return "rtl";
  }
  return rtlMatches >= ltrMatches ? "rtl" : "ltr";
}

export function resolveDirection(
  mode: TextDirectionMode,
  text: string
): "rtl" | "ltr" {
  if (mode === "auto") {
    return detectTextDirection(text);
  }
  return mode;
}

/**
 * Converts a File to a base64 Data URL for CORS-free canvas export.
 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read file as data URL"));
      }
    };
    reader.onerror = () => reject(new Error("File reading error"));
    reader.readAsDataURL(file);
  });
}

/**
 * Attempts to fetch an external image URL and convert it to a Data URL.
 * Falls back cleanly to the original URL if CORS blocks reading.
 */
export async function urlToDataUrl(url: string): Promise<string> {
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith("data:")) return trimmed;

  try {
    const response = await fetch(trimmed, { mode: "cors" });
    if (!response.ok) return trimmed;
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === "string" ? resolve(reader.result) : resolve(trimmed);
      reader.onerror = () => reject(new Error("Blob conversion failed"));
      reader.readAsDataURL(blob);
    });
  } catch {
    return trimmed;
  }
}
