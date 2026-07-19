import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useTheme } from "@/theme/ThemeContext";

const MIN_TAP_SIZE = 44;

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  fullWidth = false,
}) {
  const { theme } = useTheme();
  const { colors, radii, spacing, typeScale } = theme;

  const isDisabled = disabled || loading;

  const bgColor = {
    primary: isDisabled ? colors.textSecondary : colors.primary,
    secondary: "transparent",
    destructive: isDisabled ? colors.textSecondary : colors.danger,
  }[variant];

  const textColor = {
    primary: isDisabled ? colors.card : colors.primaryForeground,
    secondary: isDisabled ? colors.textSecondary : colors.textPrimary,
    destructive: isDisabled ? colors.card : colors.textPrimary,
  }[variant];

  const borderColor =
    variant === "secondary" ? colors.border : "transparent";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      style={[
        styles.base,
        {
          backgroundColor: bgColor,
          borderColor,
          borderRadius: radii.md,
          paddingHorizontal: spacing.xl,
          paddingVertical: spacing.md,
          minHeight: MIN_TAP_SIZE,
        },
        variant === "secondary" && styles.secondaryBorder,
        fullWidth && styles.fullWidth,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text
          style={[
            styles.label,
            {
              color: textColor,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
            },
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  secondaryBorder: {
    borderWidth: 1,
  },
  fullWidth: {
    width: "100%",
  },
  label: {
    textAlign: "center",
  },
});
