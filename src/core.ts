import { PDFDocument, PDFName, PDFDict, PDFBool, PDFString, PDFHexString } from "pdf-lib";
import { messages, type Lang } from "./messages.js";

/** Módulo de pdf.js que se inyecta: la versión "legacy" en Node y la normal en el navegador. */
export type PdfJs = Pick<typeof import("pdfjs-dist/legacy/build/pdf.mjs"), "getDocument">;

export type Severity = "error" | "warning";
export type Status = "pass" | "fail" | "n/a";

export interface CheckResult {
  id: string;
  title: string;
  wcag: string;
  status: Status;
  severity: Severity;
  /** Qué encontró Verifica, en lenguaje simple. */
  message: string;
  /** Cómo corregirlo. Vacío si pasa. */
  fix: string;
  /** Páginas afectadas (1-based). */
  pages: number[];
}

export interface Report {
  verdict: "approved" | "rejected";
  pageCount: number;
  summary: { passed: number; errors: number; warnings: number };
  checks: CheckResult[];
}

interface StructNode {
  role?: string;
  alt?: string;
  children?: StructNode[];
  type?: string;
}

const MIN_CHARS_PER_PAGE = 20;

function walk(node: StructNode | null | undefined, fn: (n: StructNode) => void) {
  if (!node) return;
  fn(node);
  node.children?.forEach((c) => walk(c, fn));
}

function readText(v: unknown): string {
  if (v instanceof PDFString || v instanceof PDFHexString) return v.decodeText().trim();
  return "";
}

function res(
  base: Omit<CheckResult, "status" | "message" | "fix" | "pages">,
  status: Status,
  message: string,
  fix = "",
  pages: number[] = [],
): CheckResult {
  return { ...base, status, message, fix, pages };
}

export async function analyzeWith(pdfjs: PdfJs, data: Uint8Array, language: Lang = "es"): Promise<Report> {
  const m = messages[language];
  // pdf-lib: metadatos del catálogo (idioma, título, marcado)
  const lib = await PDFDocument.load(data, { ignoreEncryption: true, updateMetadata: false });
  const catalog = lib.catalog;
  const lang = readText(catalog.get(PDFName.of("Lang")));
  const markInfo = catalog.lookupMaybe(PDFName.of("MarkInfo"), PDFDict);
  const marked = markInfo?.get(PDFName.of("Marked")) === PDFBool.True;
  const title = lib.getTitle()?.trim() ?? "";
  const viewer = catalog.lookupMaybe(PDFName.of("ViewerPreferences"), PDFDict);
  const displayTitle = viewer?.get(PDFName.of("DisplayDocTitle")) === PDFBool.True;
  const hasStructRoot = catalog.has(PDFName.of("StructTreeRoot"));

  // pdf.js: texto real y árbol de estructura
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(data),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  }).promise;

  const pageCount = doc.numPages;
  const noTextPages: number[] = [];
  const trees: { page: number; root: StructNode | null }[] = [];

  for (let p = 1; p <= pageCount; p++) {
    const page = await doc.getPage(p);
    const text = await page.getTextContent();
    const chars = text.items.reduce(
      (n, it) => n + ("str" in it ? it.str.replace(/\s/g, "").length : 0),
      0,
    );
    if (chars < MIN_CHARS_PER_PAGE) noTextPages.push(p);
    const root = (await page.getStructTree()) as StructNode | null;
    trees.push({ page: p, root });
  }
  await doc.destroy();

  const checks: CheckResult[] = [];

  // 1. Texto real (no escaneado)
  const textBase = { id: "texto-real", title: m.titles.textoReal, wcag: "1.4.5", severity: "error" as const };
  if (noTextPages.length === 0) {
    checks.push(res(textBase, "pass", m.textoReal.pass));
  } else {
    const all = noTextPages.length === pageCount;
    checks.push(
      res(
        textBase,
        "fail",
        all ? m.textoReal.all : m.textoReal.some(noTextPages.length, pageCount),
        m.textoReal.fix,
        noTextPages,
      ),
    );
  }

  // 2. PDF etiquetado
  const tagBase = { id: "etiquetado", title: m.titles.etiquetado, wcag: "1.3.1", severity: "error" as const };
  const hasTree = trees.some((t) => t.root && (t.root.children?.length ?? 0) > 0);
  if (marked && hasStructRoot && hasTree) {
    checks.push(res(tagBase, "pass", m.etiquetado.pass));
  } else {
    checks.push(
      res(
        tagBase,
        "fail",
        m.etiquetado.fail,
        m.etiquetado.fix,
      ),
    );
  }

  // 3. Idioma
  const langBase = { id: "idioma", title: m.titles.idioma, wcag: "3.1.1", severity: "error" as const };
  checks.push(
    lang
      ? res(langBase, "pass", m.idioma.pass(lang))
      : res(
          langBase,
          "fail",
          m.idioma.fail,
          m.idioma.fix,
        ),
  );

  // 4. Título
  const titleBase = { id: "titulo", title: m.titles.titulo, wcag: "2.4.2", severity: "warning" as const };
  if (title && /\.(pdf|docx?|pptx?|indd)$/i.test(title)) {
    checks.push(
      res(
        titleBase,
        "fail",
        m.titulo.filename(title),
        m.titulo.filenameFix,
      ),
    );
  } else if (title && displayTitle) {
    checks.push(res(titleBase, "pass", m.titulo.pass(title)));
  } else if (title) {
    checks.push(
      res(
        titleBase,
        "fail",
        m.titulo.hidden,
        m.titulo.hiddenFix,
      ),
    );
  } else {
    checks.push(
      res(
        titleBase,
        "fail",
        m.titulo.none,
        m.titulo.noneFix,
      ),
    );
  }

  // Árbol de estructura: solo si existe
  const tablesNoTh: number[] = [];
  const tablesTotal = { n: 0 };
  const figuresNoAlt: number[] = [];
  const figuresTotal = { n: 0 };
  let headingCount = 0;
  let skipped = false;
  let prevLevel = 0;

  for (const { page, root } of trees) {
    walk(root, (n) => {
      const role = n.role ?? "";
      const h = /^H([1-6])$/.exec(role);
      if (h || role === "H") {
        headingCount++;
        const lvl = h ? Number(h[1]) : 1;
        if (prevLevel && lvl > prevLevel + 1) skipped = true;
        prevLevel = lvl;
      }
    });
    walk(root, (n) => {
      if (n.role === "Table") {
        tablesTotal.n++;
        let th = false;
        walk(n, (c) => {
          if (c.role === "TH") th = true;
        });
        if (!th) tablesNoTh.push(page);
      }
      if (n.role === "Figure") {
        figuresTotal.n++;
        if (!n.alt || !n.alt.trim()) figuresNoAlt.push(page);
      }
    });
  }

  // 5. Encabezados
  const headBase = { id: "encabezados", title: m.titles.encabezados, wcag: "2.4.6", severity: "warning" as const };
  if (!hasTree) {
    checks.push(res(headBase, "n/a", m.encabezados.noStructure));
  } else if (headingCount === 0) {
    checks.push(
      res(
        headBase,
        "fail",
        m.encabezados.none,
        m.encabezados.noneFix,
      ),
    );
  } else if (skipped) {
    checks.push(
      res(
        headBase,
        "fail",
        m.encabezados.skipped,
        m.encabezados.skippedFix,
      ),
    );
  } else {
    checks.push(res(headBase, "pass", m.encabezados.pass(headingCount)));
  }

  // 6. Tablas con encabezados (fechas y montos suelen ir en tablas)
  const tblBase = { id: "tablas", title: m.titles.tablas, wcag: "1.3.1", severity: "error" as const };
  if (!hasTree || tablesTotal.n === 0) {
    checks.push(res(tblBase, "n/a", hasTree ? m.tablas.none : m.tablas.noStructure));
  } else if (tablesNoTh.length) {
    const pg = [...new Set(tablesNoTh)];
    checks.push(
      res(
        tblBase,
        "fail",
        m.tablas.fail(tablesNoTh.length, tablesTotal.n),
        m.tablas.fix,
        pg,
      ),
    );
  } else {
    checks.push(res(tblBase, "pass", m.tablas.pass(tablesTotal.n)));
  }

  // 7. Imágenes con texto alternativo
  const figBase = { id: "imagenes", title: m.titles.imagenes, wcag: "1.1.1", severity: "error" as const };
  if (!hasTree || figuresTotal.n === 0) {
    checks.push(res(figBase, "n/a", hasTree ? m.imagenes.none : m.imagenes.noStructure));
  } else if (figuresNoAlt.length) {
    checks.push(
      res(
        figBase,
        "fail",
        m.imagenes.fail(figuresNoAlt.length, figuresTotal.n),
        m.imagenes.fix,
        [...new Set(figuresNoAlt)],
      ),
    );
  } else {
    checks.push(res(figBase, "pass", m.imagenes.pass(figuresTotal.n)));
  }

  const errors = checks.filter((c) => c.status === "fail" && c.severity === "error").length;
  const warnings = checks.filter((c) => c.status === "fail" && c.severity === "warning").length;
  const passed = checks.filter((c) => c.status === "pass").length;

  return {
    verdict: errors === 0 ? "approved" : "rejected",
    pageCount,
    summary: { passed, errors, warnings },
    checks,
  };
}
