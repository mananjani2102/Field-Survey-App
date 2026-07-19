import React from "react";
import { View, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeContext";

export function Card({ children, style }) {
  const { theme, isDark } = useTheme();
  const { colors, radii, spacing } = theme;

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radii.lg,
          padding: spacing.lg,
        },

        !isDark && styles.lightShadow,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
  },
});
