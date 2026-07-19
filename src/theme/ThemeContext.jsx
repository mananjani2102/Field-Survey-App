import { createContext, useContext } from "react";
import { buildTheme } from "@/theme/theme";

const defaultTheme = buildTheme("dark");

const ThemeContext = createContext({
  theme: defaultTheme,
  toggleTheme: () => {},
  isDark: true,
});

export function useTheme() {
  return useContext(ThemeContext);
}

export { ThemeContext };
