// Local display preferences, never visitor identifiers or network requests.
(() => {
  const key = "moist-theme";
  let choice;
  try {
    choice = localStorage.getItem(key);
  } catch {
    /* Storage can be disabled. */
  }
  if (choice !== "dark" && choice !== "light") choice = null;
  const root = document.documentElement;
  const colors = root.classList.contains("home")
    ? { dark: "#001b28", light: "#fff9ec" }
    : { dark: "#0b1f33", light: "#f8f6f2" };
  function apply(theme) {
    root.dataset.theme = theme;
    const button = document.querySelector(".theme-toggle");
    if (button) {
      button.hidden = false;
      button.setAttribute("aria-pressed", String(theme === "dark"));
      button.setAttribute(
        "aria-label",
        theme === "dark" ? "Use light theme" : "Use dark theme",
      );
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", colors[theme]);
  }
  apply(choice || "dark");
  document.addEventListener("DOMContentLoaded", () => {
    apply(root.dataset.theme);
    document.querySelector(".theme-toggle")?.addEventListener("click", () => {
      choice = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(key, choice);
      } catch {
        /* Theme still works in this tab. */
      }
      apply(choice);
    });
  });
})();
