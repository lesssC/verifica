import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { analyzePdf } from "../src/analyze.js";

const load = (n: string) => readFileSync(new URL(`../fixtures/${n}.pdf`, import.meta.url));
const status = (r: Awaited<ReturnType<typeof analyzePdf>>, id: string) =>
  r.checks.find((c) => c.id === id)?.status;

describe("analyzePdf", () => {
  it("aprueba un PDF accesible", async () => {
    const r = await analyzePdf(load("accesible"));
    expect(r.verdict).toBe("approved");
    expect(r.summary.errors).toBe(0);
  });

  it("rechaza un PDF sin etiquetas ni idioma", async () => {
    const r = await analyzePdf(load("sin-etiquetas"));
    expect(r.verdict).toBe("rejected");
    expect(status(r, "etiquetado")).toBe("fail");
    expect(status(r, "idioma")).toBe("fail");
  });

  it("detecta un documento escaneado (sin texto real)", async () => {
    const r = await analyzePdf(load("escaneado"));
    expect(status(r, "texto-real")).toBe("fail");
    expect(r.verdict).toBe("rejected");
  });

  it("detecta tablas sin encabezados, imágenes sin alt y niveles saltados", async () => {
    const r = await analyzePdf(load("tabla-sin-encabezados"));
    expect(status(r, "tablas")).toBe("fail");
    expect(status(r, "imagenes")).toBe("fail");
    expect(status(r, "encabezados")).toBe("fail");
  });

  it("advierte cuando el título es un nombre de archivo", async () => {
    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.load(load("accesible"));
    doc.setTitle("Guia de matricula.pdf");
    const r = await analyzePdf(await doc.save());
    expect(status(r, "titulo")).toBe("fail");
  });

  it("falla con un archivo que no es PDF", async () => {
    await expect(analyzePdf(new TextEncoder().encode("hola"))).rejects.toThrow();
  });
});
