// Se ejecuta antes de pintar para aplicar las preferencias guardadas y evitar un parpadeo de tema.
// La lógica completa (panel, guardado) vive en preferences.js.
(function () {
  var d = document.documentElement;
  var p = {};
  try {
    p = JSON.parse(localStorage.getItem("verifica.prefs.v1") || "{}") || {};
  } catch (e) {}
  var systemDark = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  var theme = p.theme === "light" || p.theme === "dark" ? p.theme : systemDark ? "dark" : "light";
  var sizes = [80, 90, 100, 110, 125, 150, 175, 200];
  d.setAttribute("data-theme", theme);
  d.setAttribute("data-palette", p.palette === "cvd" ? "cvd" : "standard");
  d.setAttribute("data-font", p.font === "atkinson" || p.font === "dyslexic" ? p.font : "system");
  d.setAttribute("data-comfort", p.comfort ? "on" : "off");
  d.setAttribute("data-focus", p.focus ? "on" : "off");
  d.style.setProperty("--scale", sizes.indexOf(p.size) >= 0 ? p.size : 100);
  var lang = p.lang === "en" || p.lang === "es" ? p.lang : (navigator.language || "es").toLowerCase().indexOf("en") === 0 ? "en" : "es";
  d.lang = lang;
})();
