export type Theme = "light" | "dark";

export const THEME_KEY = "nh-theme";

export function readTheme(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  return attr === "light" ? "light" : "dark";
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#070707" : "#f6f6f4");
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore private-mode storage failures */
  }
}
