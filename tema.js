const themePreference = window.matchMedia("(prefers-color-scheme: dark)");
let savedTheme = null;
let themeTransitionTimer;

try {
  savedTheme = localStorage.getItem("nutricalendar-theme");
} catch {
  // The theme still works when the browser restricts local storage.
}

function applyTheme(theme, animate = false) {
  if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    clearTimeout(themeTransitionTimer);
    document.documentElement.classList.add("theme-changing");
    // Start from the currently painted colors, including during rapid toggles.
    void document.documentElement.offsetWidth;
    themeTransitionTimer = setTimeout(() => {
      document.documentElement.classList.remove("theme-changing");
    }, 500);
  }
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content =
    theme === "dark" ? "#101a15" : "#faf9f2";
  const toggle = document.querySelector("#theme-toggle");
  const label = theme === "dark" ? "Activar modo claro" : "Activar modo oscuro";
  if (toggle) {
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    toggle.setAttribute("aria-pressed", String(theme === "dark"));
  }
}

applyTheme(
  savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : themePreference.matches ? "dark" : "light"
);

themePreference.addEventListener("change", (event) => {
  if (!savedTheme) applyTheme(event.matches ? "dark" : "light", true);
});

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(document.documentElement.dataset.theme);
  document.querySelector("#theme-toggle").addEventListener("click", () => {
    savedTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(savedTheme, true);
    try {
      localStorage.setItem("nutricalendar-theme", savedTheme);
    } catch {
      // Keep the selected theme for the current visit.
    }
  });
});
