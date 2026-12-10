import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { analyzeWith, type Report } from "./core.js";
import type { Lang } from "./messages.js";

export type { Report, CheckResult, Severity, Status } from "./core.js";

/** Análisis en Node (servidor y pruebas). */
export function analyzePdf(data: Uint8Array, language: Lang = "es"): Promise<Report> {
  return analyzeWith(pdfjs, data, language);
}
