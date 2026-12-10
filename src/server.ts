import { createServer, type IncomingMessage } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { analyzePdf } from "./analyze.js";
import { messages, parseLang } from "./messages.js";

const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));
const MAX_BYTES = 20 * 1024 * 1024;
const PORT = Number(process.env.PORT ?? 3000);

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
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
  const url = new URL(req.url ?? "/", "http://localhost");
  const m = messages[parseLang(url.searchParams.get("lang"))];
  try {

    if (req.method === "POST" && url.pathname === "/api/verify") {
      const body = await readBody(req);
      if (body.subarray(0, 5).toString("latin1") !== "%PDF-") {
        return json(400, { error: m.errors.invalidPdf });
      }
      try {
        return json(200, await analyzePdf(new Uint8Array(body), parseLang(url.searchParams.get("lang"))));
      } catch {
        return json(422, { error: m.errors.unreadable });
      }
    }

    if (req.method === "GET") {
      const rel = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
      const file = normalize(join(PUBLIC_DIR, rel));
      if (!file.startsWith(PUBLIC_DIR + sep)) return json(404, { error: m.errors.notFound });
      try {
        const data = await readFile(file);
        const headers: Record<string, string> = { "content-type": TYPES[extname(file)] ?? "application/octet-stream" };
        if (extname(file) === ".woff2") headers["cache-control"] = "public, max-age=31536000, immutable";
        res.writeHead(200, headers);
        return res.end(data);
      } catch {
        return json(404, { error: m.errors.notFound });
      }
    }
    json(405, { error: m.errors.method });
  } catch (e) {
    const status = (e as { status?: number }).status ?? 500;
    json(status, { error: status === 413 ? m.errors.tooLarge : m.errors.internal });
  }
});

server.listen(PORT, () => console.log(`Verifica en http://localhost:${PORT}`));
