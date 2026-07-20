import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useColorScheme } from "react-native";
import { ThemeContext } from "@/theme/ThemeContext";
import { buildTheme } from "@/theme/theme";
import { getItem, setItem } from "@/services/storage";

const THEME_STORAGE_KEY = "@theme_mode";

export function ThemeProvider({ children }) {
  const systemColorScheme = useColorScheme();
  const [mode, setMode] = useState("system");

  useEffect(() => {
    async function loadTheme() {
      const stored = await getItem(THEME_STORAGE_KEY);
      if (stored === "light" || stored === "dark") {
        setMode(stored);
      } else {
        setMode("system");
      }
    }
    loadTheme();
  }, []);

  const setThemeMode = useCallback(async (newMode) => {
    if (newMode === "system" || newMode === "light" || newMode === "dark") {
      setMode(newMode);
      await setItem(THEME_STORAGE_KEY, newMode);
    }
  }, []);

  const activeMode = mode === "system" ? (systemColorScheme || "dark") : mode;

  const value = useMemo(
    () => ({
      theme: buildTheme(activeMode),
      setThemeMode,
      isDark: activeMode === "dark",
      mode,
    }),
    [activeMode, mode, setThemeMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
