// La build normal de pdf.js no trae tipos propios; comparte la API con la "legacy".
declare module "pdfjs-dist/build/pdf.mjs" {
  export * from "pdfjs-dist/legacy/build/pdf.mjs";
}
