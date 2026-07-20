import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeContext";
import { BenchmarkDisc } from "./BenchmarkDisc";
import { Button } from "./Button";

export function EmptyState({ title, message, actionLabel, onAction }) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;

  return (
    <View style={[styles.container, { padding: spacing.xxl }]}>
      <BenchmarkDisc size={56} color={colors.textSecondary} />

      <Text
        style={[
          styles.title,
          {
            color: colors.textPrimary,
            fontFamily: typeScale.h2.fontFamily,
            fontSize: typeScale.h2.fontSize,
            marginTop: spacing.xl,
          },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.message,
          {
            color: colors.textSecondary,
            fontFamily: typeScale.body.fontFamily,
            fontSize: typeScale.body.fontSize,
            marginTop: spacing.sm,
          },
        ]}
      >
        {message}
      </Text>
      {actionLabel && onAction && (
        <View style={{ marginTop: spacing.xl }}>
          <Button label={actionLabel} onPress={onAction} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  title: {
    textAlign: "center",
  },
  message: {
    textAlign: "center",
    maxWidth: 280,
  },
});
