import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeContext";
import { BenchmarkSpinner } from "./BenchmarkDisc";

export function LoadingState({ message }) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <BenchmarkSpinner size={40} />
      {message && (
        <Text
          style={[
            styles.message,
            {
              color: colors.textSecondary,
              fontFamily: typeScale.body.fontFamily,
              fontSize: typeScale.body.fontSize,
              marginTop: spacing.lg,
            },
          ]}
        >
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  message: {
    textAlign: "center",
  },
});
