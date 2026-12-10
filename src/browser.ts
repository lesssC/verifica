import * as pdfjs from "pdfjs-dist/build/pdf.mjs";
import { analyzeWith, type Report } from "./core.js";
import { messages, parseLang, type Lang } from "./messages.js";

// El worker de pdf.js se copia junto a este archivo (ver "build:web" en package.json).
pdfjs.GlobalWorkerOptions.workerSrc = new URL("vendor/pdf.worker.js", document.baseURI).href;

/**
 * Analiza el PDF en el navegador: el documento no sale del equipo.
 * Lanza Error con un mensaje ya traducido si el archivo no es un PDF legible.
 */
export async function verify(data: Uint8Array, language: string): Promise<Report> {
  const lang: Lang = parseLang(language);
  const m = messages[lang].errors;
  if (String.fromCharCode(...data.subarray(0, 5)) !== "%PDF-") throw new Error(m.invalidPdf);
  try {
    return await analyzeWith(pdfjs, data, lang);
  } catch {
    throw new Error(m.unreadable);
  }
}
