/* Runs before the first paint so the app never flashes in the wrong theme. */
(function applySavedTheme() {
  let theme = "auto";
  try { theme = JSON.parse(localStorage.getItem("ccarp.metro"))?.set?.theme ?? "auto"; } catch { /* first visit */ }
  const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = theme === "auto" ? system : theme;
})();
