import type { LayoutLine, StructureBlock } from "./index";

export function detectStructure(
  lines: LayoutLine[] | null | undefined,
  options?: { direction?: "rtl" | "ltr" },
): StructureBlock[];
export function structureToMarkdown(blocks: StructureBlock[]): string;
export function structureToText(blocks: StructureBlock[]): string;
