import type { Raster } from "./index";
export function binarizeSauvola(
  img: { width: number; height: number; data: Uint8ClampedArray },
  options?: { window?: number; k?: number; r?: number; polarity?: "dark" | "auto" },
): Raster;
