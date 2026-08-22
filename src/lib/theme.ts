export type ThemePreference = "light" | "dark" | "system";

export function resolveThemePreference(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): "light" | "dark" {
  if (preference === "system") return systemPrefersDark ? "dark" : "light";
  return preference;
}
