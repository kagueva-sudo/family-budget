/* =====================================================
   ПЕРЕКЛЮЧЕНИЕ ТЕМЫ (светлая / тёмная)
   Общий модуль для всех страниц сайта.
   Выбор сохраняется в localStorage браузера.
===================================================== */
const THEME_STORAGE_KEY = "family-budget-theme";

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    const toggleBtn = document.getElementById("themeToggle");
    if (!toggleBtn) return;

    if (theme === "dark") {
        toggleBtn.textContent = "☀️";
        toggleBtn.title = "Включить светлую тему";
    } else {
        toggleBtn.textContent = "🌙";
        toggleBtn.title = "Включить тёмную тему";
    }

    /* Событие для перерисовки графиков на странице калькулятора */
    document.dispatchEvent(new CustomEvent("themeChanged", { detail: { theme } }));
}

function toggleTheme() {
    const currentTheme =
        document.documentElement.getAttribute("data-theme") || "light";
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
}

(function initTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    if (savedTheme === "dark" || savedTheme === "light") {
        applyTheme(savedTheme);
    } else {
        applyTheme("light");
    }
})();
