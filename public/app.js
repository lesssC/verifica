const form = document.getElementById("form");
const out = document.getElementById("resultado");
const LABEL = { pass: "Cumple", fail: "No cumple", "n/a": "No aplica" };

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function render(r) {
  const approved = r.verdict === "approved";
  const head = approved
    ? "Documento APROBADO: puede publicarse."
    : `Documento NO APROBADO: se encontraron ${r.summary.errors} errores y ${r.summary.warnings} advertencias. No debe publicarse hasta corregirlo.`;
  const items = r.checks.map((c) => {
    const sev = c.status === "fail" ? ` (${c.severity === "error" ? "error" : "advertencia"})` : "";
    const pages = c.pages.length ? `<p>Páginas: ${c.pages.join(", ")}</p>` : "";
    const fix = c.fix ? `<p class="fix"><strong>Cómo corregirlo:</strong> ${esc(c.fix)}</p>` : "";
    return `<li class="${c.status} ${c.severity}"><h3><span class="tag">${LABEL[c.status]}${sev}</span> — ${esc(c.title)} <small>(WCAG ${c.wcag})</small></h3><p>${esc(c.message)}</p>${pages}${fix}</li>`;
  });
  out.innerHTML = `<h2>Resultado</h2><p class="verdict ${r.verdict}" role="status">${head}</p><p>${r.pageCount} páginas analizadas.</p><ul class="checks">${items.join("")}</ul>`;
  out.focus();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const file = document.getElementById("archivo").files[0];
  if (!file) return;
  const btn = form.querySelector("button");
  btn.disabled = true;
  out.textContent = "Analizando el documento…";
  try {
    const resp = await fetch("/api/verify", { method: "POST", headers: { "content-type": "application/pdf" }, body: file });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error ?? "Error desconocido");
    render(data);
  } catch (err) {
    out.innerHTML = `<p class="error-msg" role="alert">${esc(err.message)}</p>`;
  } finally {
    btn.disabled = false;
  }
});
