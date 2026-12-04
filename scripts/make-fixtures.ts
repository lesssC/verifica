import { writeFileSync, mkdirSync } from "node:fs";
import {
  PDFDocument, PDFName, PDFDict, PDFArray, PDFNumber, PDFString, PDFRef, PDFBool,
  StandardFonts, rgb, endMarkedContent, PDFOperator, PDFOperatorNames,
} from "pdf-lib";

interface Opts {
  tagged: boolean;
  lang: boolean;
  title: boolean;
  text: boolean;
  headings: [number, number];
  tableHeaders: boolean;
  figure: "alt" | "noalt" | "none";
}

type Leaf = { role: string; mcid: number; ref?: PDFRef; alt?: string };

async function build(o: Opts): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const page = pdf.addPage([595, 842]);
  const ctx = pdf.context;
  let mcid = 0;
  const leaves: Leaf[] = [];

  const mark = (role: string, draw: () => void, alt?: string) => {
    if (!o.tagged) return draw();
    const id = mcid++;
    const tag = role === "TH" || role === "TD" ? "P" : role;
    page.pushOperators(PDFOperator.of(PDFOperatorNames.BeginMarkedContentSequence, [PDFName.of(tag), ctx.obj({ MCID: id }) as any]));
    draw();
    page.pushOperators(endMarkedContent());
    leaves.push({ role, mcid: id, alt });
  };
  const text = (t: string, x: number, y: number, size = 12) => {
    if (o.text) page.drawText(t, { x, y, size, font });
    else page.drawRectangle({ x, y, width: t.length * 5, height: size, color: rgb(0.4, 0.4, 0.4) });
  };

  mark(`H${o.headings[0]}`, () => text("Guia de matricula 2027-I", 50, 780, 20));
  mark("P", () => text("La matricula regular inicia el 15 de febrero y cierra el 28 de febrero.", 50, 750));
  mark(`H${o.headings[1]}`, () => text("Cronograma y pagos", 50, 710, 16));
  mark("TH", () => text("Concepto", 50, 680));
  mark("TH", () => text("Monto", 250, 680));
  mark("TD", () => text("Matricula", 50, 660));
  mark("TD", () => text("S/ 350.00", 250, 660));
  if (o.figure !== "none") {
    mark("Figure", () => page.drawRectangle({ x: 50, y: 560, width: 120, height: 70, color: rgb(0.8, 0.85, 0.95) }), o.figure === "alt" ? "Mapa del campus con la ubicacion de la oficina de matricula" : undefined);
  }

  if (o.tagged) {
    const mk = (d: Record<string, unknown>) => ctx.obj(d as any);
    const root = ctx.nextRef();
    const docRef = ctx.nextRef();
    const elem = (S: string, parent: PDFRef, kids: unknown[], extra: Record<string, unknown> = {}) => {
      const ref = ctx.nextRef();
      ctx.assign(ref, mk({ Type: "StructElem", S, P: parent, K: kids, ...extra }));
      return ref;
    };
    const leafRefs: PDFRef[] = [];
    const leaf = (i: number, parent: PDFRef) => {
      const l = leaves[i];
      const S = !o.tableHeaders && l.role === "TH" ? "TD" : l.role;
      const extra: Record<string, unknown> = { Pg: page.ref };
      if (l.alt) extra.Alt = PDFString.of(l.alt);
      const ref = elem(S, parent, [l.mcid], extra);
      leafRefs[l.mcid] = ref;
      return ref;
    };
    const kids: PDFRef[] = [];
    kids.push(leaf(0, docRef), leaf(1, docRef), leaf(2, docRef));
    const tbl = ctx.nextRef();
    const mkRow = (a: number, b: number) => {
      const row = ctx.nextRef();
      const c1 = leaf(a, row);
      const c2 = leaf(b, row);
      ctx.assign(row, mk({ Type: "StructElem", S: "TR", P: tbl, K: [c1, c2] }));
      return row;
    };
    ctx.assign(tbl, mk({ Type: "StructElem", S: "Table", P: docRef, K: [mkRow(3, 4), mkRow(5, 6)] }));
    kids.push(tbl);
    if (o.figure !== "none") kids.push(leaf(7, docRef));
    ctx.assign(docRef, mk({ Type: "StructElem", S: "Document", P: root, K: kids }));
    const nums = ctx.obj([0, ctx.obj(leafRefs)]);
    ctx.assign(root, mk({ Type: "StructTreeRoot", K: [docRef], ParentTree: ctx.obj({ Nums: nums }) }));
    page.node.set(PDFName.of("StructParents"), PDFNumber.of(0));
    pdf.catalog.set(PDFName.of("StructTreeRoot"), root);
    pdf.catalog.set(PDFName.of("MarkInfo"), ctx.obj({ Marked: PDFBool.True }));
  }
  if (o.lang) pdf.catalog.set(PDFName.of("Lang"), PDFString.of("es-PE"));
  if (o.title) {
    pdf.setTitle("Guia de matricula 2027-I");
    pdf.catalog.set(PDFName.of("ViewerPreferences"), ctx.obj({ DisplayDocTitle: PDFBool.True }));
  }
  return pdf.save();
}

const base: Opts = { tagged: true, lang: true, title: true, text: true, headings: [1, 2], tableHeaders: true, figure: "alt" };
const variants: Record<string, Opts> = {
  "accesible.pdf": base,
  "sin-etiquetas.pdf": { ...base, tagged: false, lang: false, title: false },
  "escaneado.pdf": { ...base, tagged: false, text: false, lang: false, title: false },
  "tabla-sin-encabezados.pdf": { ...base, tableHeaders: false, figure: "noalt", headings: [1, 3] },
};

mkdirSync("fixtures", { recursive: true });
for (const [name, o] of Object.entries(variants)) {
  writeFileSync(`fixtures/${name}`, await build(o));
  console.log("generado", name);
}
