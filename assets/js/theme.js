/**
 * LogiFlow Theme Manager
 * Dark Mode by default with Light Mode fallback and LocalStorage persistence.
 */

const themeManager = {
  currentTheme: localStorage.getItem("nexus_theme") || "dark",

  init() {
    this.applyTheme(this.currentTheme);
    this.bindEvents();
  },

  applyTheme(theme) {
    this.currentTheme = theme;
    localStorage.setItem("nexus_theme", theme);

    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    this.updateToggleIcons();
    window.dispatchEvent(new CustomEvent("themeChanged", { detail: { theme } }));
  },

  toggleTheme() {
    const newTheme = this.currentTheme === "dark" ? "light" : "dark";
    this.applyTheme(newTheme);
  },

  updateToggleIcons() {
    const toggleBtns = document.querySelectorAll(".theme-toggle-btn");
    toggleBtns.forEach(btn => {
      const isDark = this.currentTheme === "dark";
      btn.innerHTML = isDark 
        ? `<i class="fa-solid fa-sun text-amber-400 text-lg"></i>` 
        : `<i class="fa-solid fa-moon text-indigo-600 text-lg"></i>`;
      btn.setAttribute("title", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
    });
  },

  bindEvents() {
    document.addEventListener("click", (e) => {
      const toggleBtn = e.target.closest(".theme-toggle-btn");
      if (toggleBtn) {
        this.toggleTheme();
      }
    });
  }
};

// Initialize theme on DOM loaded
document.addEventListener("DOMContentLoaded", () => {
  themeManager.init();
});
