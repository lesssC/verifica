import { createServer, type IncomingMessage } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { analyzePdf } from "./analyze.js";

const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));
const MAX_BYTES = 20 * 1024 * 1024;
const PORT = Number(process.env.PORT ?? 3000);

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > MAX_BYTES) throw Object.assign(new Error("too large"), { status: 413 });
    chunks.push(c as Buffer);
  }
  return Buffer.concat(chunks);
}

const server = createServer(async (req, res) => {
  const json = (status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body));
  };
  try {
    const url = new URL(req.url ?? "/", "http://localhost");

    if (req.method === "POST" && url.pathname === "/api/verify") {
      const body = await readBody(req);
      if (body.subarray(0, 5).toString("latin1") !== "%PDF-") {
        return json(400, { error: "El archivo no es un PDF válido." });
      }
      try {
        return json(200, await analyzePdf(new Uint8Array(body)));
      } catch {
        return json(422, { error: "No se pudo leer el PDF. Puede estar dañado o protegido con contraseña." });
      }
    }

    if (req.method === "GET") {
      const rel = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
      const file = normalize(join(PUBLIC_DIR, rel));
      if (!file.startsWith(PUBLIC_DIR + sep)) return json(404, { error: "No encontrado" });
      try {
        const data = await readFile(file);
        res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
        return res.end(data);
      } catch {
        return json(404, { error: "No encontrado" });
      }
    }
    json(405, { error: "Método no permitido" });
  } catch (e) {
    const status = (e as { status?: number }).status ?? 500;
    json(status, { error: status === 413 ? "El archivo supera los 20 MB." : "Error interno." });
  }
});

server.listen(PORT, () => console.log(`Verifica en http://localhost:${PORT}`));
