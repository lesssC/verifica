const MAX_BYTES = 20 * 1024 * 1024;
const TIMEOUT_MS = 90_000;
const MAX_PAGES_SHOWN = 20;

const form = document.getElementById("form");
const input = document.getElementById("archivo");
const fileError = document.getElementById("archivo-error");
const button = document.getElementById("enviar");
const out = document.getElementById("resultado");
const live = document.getElementById("estado");
const skip = document.getElementById("skip");
const IDLE_LABEL = button.textContent;

const LABEL = { pass: "Cumple", fail: "No cumple", "n/a": "No aplica" };
const plural = new Intl.PluralRules("es");

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const count = (n, one, many) => `${n} ${plural.select(n) === "one" ? one : many}`;

function setFileError(msg) {
  fileError.textContent = msg ?? "";
  fileError.hidden = !msg;
  input.setAttribute("aria-invalid", msg ? "true" : "false");
}

function validate(file) {
  if (!file) return "Elige un archivo PDF para verificar.";
  if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") return "El archivo no es un PDF. Elige un documento con extensión .pdf.";
  if (file.size === 0) return "El archivo está vacío. Elige otro documento.";
  if (file.size > MAX_BYTES) return `El archivo pesa ${(file.size / 1048576).toFixed(1)} MB y el máximo es 20 MB. Comprímelo o elige otro.`;
  return null;
}

function pagesText(pages) {
  if (!pages.length) return "";
  const shown = pages.slice(0, MAX_PAGES_SHOWN).join(", ");
  const rest = pages.length - MAX_PAGES_SHOWN;
  return `<p>Páginas: ${shown}${rest > 0 ? ` y ${rest} más` : ""}</p>`;
}

function render(r, fileName) {
  const approved = r.verdict === "approved";
  const found = `${count(r.summary.errors, "error", "errores")} y ${count(r.summary.warnings, "advertencia", "advertencias")}`;
  const head = approved
    ? "Documento APROBADO: puede publicarse."
    : `Documento NO APROBADO: se encontraron ${found}. No debe publicarse hasta corregirlo.`;
  const items = r.checks.map((c) => {
    const sev = c.status === "fail" ? ` (${c.severity === "error" ? "error" : "advertencia"})` : "";
    const fix = c.fix ? `<p class="fix"><strong>Cómo corregirlo:</strong> ${esc(c.fix)}</p>` : "";
    return `<li class="${esc(c.status)} ${esc(c.severity)}"><h3><span class="tag">${LABEL[c.status]}${sev}</span> <span class="titulo">${esc(c.title)}</span></h3><p>${esc(c.message)}</p>${pagesText(c.pages)}${fix}<p class="ref">Criterio WCAG ${esc(c.wcag)}</p></li>`;
  });
  const when = new Intl.DateTimeFormat("es-PE", { dateStyle: "long", timeStyle: "short" }).format(new Date());
  out.innerHTML = `<h2 id="resultado-titulo" tabindex="-1">Resultado</h2><p class="meta">Archivo: ${esc(fileName)} · ${esc(when)}</p><p class="verdict ${approved ? "approved" : "rejected"}">${head}</p><p>${count(r.pageCount, "página analizada", "páginas analizadas")}.</p><ul class="checks">${items.join("")}</ul>`;
  live.textContent = approved ? "Verificación terminada. Documento aprobado." : `Verificación terminada. Documento no aprobado: ${found}.`;
  skip.hidden = false;
  const title = document.getElementById("resultado-titulo");
  title.focus({ preventScroll: true });
  // En pantallas angostas el veredicto queda cortado: se lleva el resultado al inicio de la vista.
  title.scrollIntoView({ block: window.matchMedia("(max-width: 40rem)").matches ? "start" : "nearest" });
}

function showError(msg) {
  out.innerHTML = `<p class="error-msg" role="alert">${esc(msg)} Puedes volver a pulsar «Verificar documento».</p>`;
  skip.hidden = true;
}

function messageFor(status, serverMsg) {
  if (serverMsg) return serverMsg;
  if (status === 413) return "El archivo supera los 20 MB.";
  if (status === 429) return "Hay demasiadas verificaciones en curso. Espera un momento.";
  if (status >= 500) return "Verifica tuvo un problema interno.";
  return "No se pudo completar la verificación.";
}

let busy = false;

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (busy) return;
  const file = input.files[0];
  const problem = validate(file);
  setFileError(problem);
  if (problem) {
    input.focus();
    return;
  }

  busy = true;
  button.setAttribute("aria-disabled", "true");
  out.setAttribute("aria-busy", "true");
  button.textContent = "Analizando…";
  out.innerHTML = '<p class="loading">Analizando el documento. Puede tardar unos segundos si tiene muchas páginas.</p>';
  skip.hidden = true;
  live.textContent = "Analizando el documento…";

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const resp = await fetch("/api/verify", { method: "POST", headers: { "content-type": "application/pdf" }, body: file, signal: ctrl.signal });
    let data = null;
    try {
      data = await resp.json();
    } catch {
      /* respuesta sin JSON */
    }
    if (!resp.ok || !data) throw Object.assign(new Error(messageFor(resp.status, data?.error)), { handled: true });
    render(data, file.name);
  } catch (err) {
    let msg = err.message;
    if (err.name === "AbortError") msg = "El análisis tardó demasiado y se canceló.";
    else if (!err.handled) msg = "No se pudo conectar con Verifica. Revisa tu conexión.";
    showError(msg);
    live.textContent = ""; // el role="alert" del mensaje ya lo anuncia
  } finally {
    clearTimeout(timer);
    busy = false;
    button.removeAttribute("aria-disabled");
    button.textContent = IDLE_LABEL;
    out.setAttribute("aria-busy", "false");
  }
});

input.addEventListener("change", () => setFileError(null));
