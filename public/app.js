import { t, getLang, dateFormatter } from "./i18n.js";
import { initPreferences } from "./preferences.js";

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
const LABEL = { pass: "label.pass", fail: "label.fail", "n/a": "label.na" };
let busy = false;
let last = null; // último informe, para volver a dibujarlo al cambiar de idioma

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function setFileError(msg) {
  fileError.textContent = msg ?? "";
  fileError.hidden = !msg;
  input.setAttribute("aria-invalid", msg ? "true" : "false");
}

function validate(file) {
  if (!file) return t("val.none");
  if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") return t("val.notPdf");
  if (file.size === 0) return t("val.empty");
  if (file.size > MAX_BYTES) return t("val.big", (file.size / 1048576).toFixed(1));
  return null;
}

function pagesText(pages) {
  if (!pages.length) return "";
  const shown = pages.slice(0, MAX_PAGES_SHOWN).join(", ");
  const rest = pages.length - MAX_PAGES_SHOWN;
  return `<p>${esc(t("pages.label"))}: ${shown}${rest > 0 ? esc(t("pages.more", rest)) : ""}</p>`;
}

function foundText(r) {
  return t("count.errors", r.summary.errors) + t("and") + t("count.warnings", r.summary.warnings);
}

function render(r, fileName, { announce = true } = {}) {
  last = { r, fileName, when: last?.when ?? new Date() };
  const approved = r.verdict === "approved";
  const found = foundText(r);
  const head = approved ? t("verdict.approved") : t("verdict.rejected", found);
  const rows = r.checks.map((c) => {
    const sev = c.status === "fail" ? ` (${t(c.severity === "error" ? "sev.error" : "sev.warning")})` : "";
    const fix = c.fix ? `<p class="fix"><strong>${esc(t("fix.label"))}</strong> ${esc(c.fix)}</p>` : "";
    return `<li class="${esc(c.status)} ${esc(c.severity)}"><h3><span class="tag">${esc(t(LABEL[c.status]))}${esc(sev)}</span> <span class="titulo">${esc(c.title)}</span></h3><p>${esc(c.message)}</p>${pagesText(c.pages)}${fix}<p class="ref">${esc(t("wcag.ref", c.wcag))}</p></li>`;
  });
  const hidden = r.checks.filter((c) => c.status !== "fail").length;
  const when = dateFormatter().format(last.when);
  out.innerHTML = `<h2 id="resultado-titulo" tabindex="-1">${esc(t("result.title"))}</h2><p class="meta">${esc(t("result.meta", fileName, when))}</p><p class="verdict ${approved ? "approved" : "rejected"}">${esc(head)}</p><p>${esc(t("pages.analyzed", r.pageCount))}</p><ul class="checks">${rows.join("")}</ul><p class="omitted">${esc(t("omitted", hidden))}</p>`;
  skip.hidden = false;
  if (!announce) return;
  live.textContent = approved ? t("live.approved") : t("live.rejected", found);
  const title = document.getElementById("resultado-titulo");
  title.focus({ preventScroll: true });
  // En pantallas angostas el veredicto queda cortado: se lleva el resultado al inicio de la vista.
  title.scrollIntoView({ block: window.matchMedia("(max-width: 40rem)").matches ? "start" : "nearest" });
}

function showError(msg) {
  out.innerHTML = `<p class="error-msg" role="alert">${esc(msg)}${esc(t("err.retry"))}</p>`;
  last = null;
  skip.hidden = true;
}

function messageFor(status, serverMsg) {
  if (serverMsg) return serverMsg;
  if (status === 413) return t("err.tooLarge");
  if (status === 429) return t("err.rate");
  if (status >= 500) return t("err.server");
  return t("err.generic");
}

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
  button.textContent = t("btn.busy");
  out.innerHTML = `<p class="loading">${esc(t("loading"))}</p>`;
  last = null;
  skip.hidden = true;
  live.textContent = t("live.analyzing");

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const resp = await fetch(`/api/verify?lang=${getLang()}`, { method: "POST", headers: { "content-type": "application/pdf" }, body: file, signal: ctrl.signal });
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
    if (err.name === "AbortError") msg = t("err.timeout");
    else if (!err.handled) msg = t("err.network");
    showError(msg);
    live.textContent = ""; // el role="alert" del mensaje ya lo anuncia
  } finally {
    clearTimeout(timer);
    busy = false;
    button.removeAttribute("aria-disabled");
    button.textContent = t("btn.verify");
    out.setAttribute("aria-busy", "false");
  }
});

input.addEventListener("change", () => setFileError(null));

// Al cambiar de idioma: se repinta lo ya mostrado. El informe vuelve a pedirse al servidor para
// traducir también los mensajes del análisis.
initPreferences({
  onLangChange: async () => {
    setFileError(null);
    button.textContent = t("btn.verify");
    if (!last || busy) return;
    const file = input.files[0];
    if (!file) return render(last.r, last.fileName, { announce: false });
    try {
      const resp = await fetch(`/api/verify?lang=${getLang()}`, { method: "POST", headers: { "content-type": "application/pdf" }, body: file });
      if (resp.ok) render(await resp.json(), file.name, { announce: false });
    } catch {
      render(last.r, last.fileName, { announce: false });
    }
  },
});
