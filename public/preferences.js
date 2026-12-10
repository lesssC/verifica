import { detectLang, setLang, t, translateStatic } from "./i18n.js";

const KEY = "verifica.prefs.v1";
export const SIZES = [80, 90, 100, 110, 125, 150, 175, 200];
const DEFAULTS = { lang: null, theme: "system", palette: "standard", font: "system", comfort: false, focus: false, size: 100 };

function load() {
  try {
    return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) || "{}") || {}) };
  } catch {
    return { ...DEFAULTS };
  }
}

function save(p) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* almacenamiento bloqueado: las preferencias valen solo en esta visita */
  }
}

const dark = window.matchMedia("(prefers-color-scheme: dark)");

function apply(p) {
  const d = document.documentElement;
  const theme = p.theme === "system" ? (dark.matches ? "dark" : "light") : p.theme;
  d.setAttribute("data-theme", theme);
  d.setAttribute("data-palette", p.palette);
  d.setAttribute("data-font", p.font);
  d.setAttribute("data-comfort", p.comfort ? "on" : "off");
  d.setAttribute("data-focus", p.focus ? "on" : "off");
  d.style.setProperty("--scale", SIZES.includes(p.size) ? p.size : 100);
}

/** Conecta el panel de preferencias. `onLangChange(lang)` se llama cuando cambia el idioma. */
export function initPreferences({ onLangChange }) {
  let prefs = load();
  const lang0 = prefs.lang === "en" || prefs.lang === "es" ? prefs.lang : detectLang();
  setLang(lang0);

  const form = document.getElementById("prefs-form");
  const sizeOut = document.getElementById("size-out");
  const dec = document.getElementById("size-dec");
  const inc = document.getElementById("size-inc");
  const live = document.getElementById("estado");

  const effectiveLang = () => (prefs.lang === "en" || prefs.lang === "es" ? prefs.lang : detectLang());

  function syncControls() {
    form.querySelectorAll("input[type=radio]").forEach((r) => {
      const current = r.name === "lang" ? effectiveLang() : prefs[r.name];
      r.checked = r.value === current;
    });
    form.elements.comfort.checked = prefs.comfort;
    form.elements.focus.checked = prefs.focus;
    sizeOut.textContent = t("size.value", prefs.size);
    const i = SIZES.indexOf(prefs.size);
    dec.setAttribute("aria-disabled", String(i <= 0));
    inc.setAttribute("aria-disabled", String(i >= SIZES.length - 1));
  }

  function commit({ langChanged = false } = {}) {
    apply(prefs);
    save(prefs);
    if (langChanged) {
      setLang(effectiveLang());
      translateStatic();
      onLangChange?.(effectiveLang());
      live.textContent = t("prefs.lang.changed");
    }
    syncControls();
  }

  function step(delta) {
    const i = SIZES.indexOf(prefs.size);
    const next = SIZES[Math.min(SIZES.length - 1, Math.max(0, i + delta))];
    if (next === prefs.size) return;
    prefs = { ...prefs, size: next };
    commit();
  }

  form.addEventListener("change", (e) => {
    const el = e.target;
    if (el.type === "radio") {
      if (el.name === "lang") {
        prefs = { ...prefs, lang: el.value };
        commit({ langChanged: true });
      } else {
        prefs = { ...prefs, [el.name]: el.value };
        commit();
      }
    } else if (el.type === "checkbox") {
      prefs = { ...prefs, [el.name]: el.checked };
      commit();
    }
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  dec.addEventListener("click", () => step(-1));
  inc.addEventListener("click", () => step(1));
  document.getElementById("prefs-reset").addEventListener("click", () => {
    const before = effectiveLang();
    prefs = { ...DEFAULTS };
    commit({ langChanged: effectiveLang() !== before });
    live.textContent = t("prefs.reset.done");
  });

  // Con tema "Del sistema", sigue los cambios del sistema operativo.
  dark.addEventListener("change", () => {
    if (prefs.theme === "system") apply(prefs);
  });

  // Panel desplegable desde el engranaje (no modal): Esc o clic fuera lo cierran.
  const panel = document.getElementById("prefs");
  const toggle = document.getElementById("prefs-toggle");
  const setOpen = (open, { restoreFocus = false } = {}) => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) document.getElementById("prefs-title").focus();
    else if (restoreFocus) toggle.focus();
  };
  toggle.addEventListener("click", () => setOpen(panel.hidden));
  document.getElementById("prefs-close").addEventListener("click", () => setOpen(false, { restoreFocus: true }));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) setOpen(false, { restoreFocus: true });
  });
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });

  apply(prefs);
  translateStatic();
  syncControls();
}
