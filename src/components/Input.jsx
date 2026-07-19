import React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeContext";

export function Input({
  label,
  error,
  helperText,
  multiline,
  ...textInputProps
}) {
  const { theme } = useTheme();
  const { colors, radii, spacing, typeScale } = theme;

  const hasError = Boolean(error);

  return (
    <View style={[styles.wrapper, { marginBottom: spacing.lg }]}>
      <Text
        style={[
          styles.label,
          {
            color: colors.textSecondary,
            fontFamily: typeScale.label.fontFamily,
            fontSize: typeScale.label.fontSize,
            marginBottom: spacing.xs,
          },
        ]}
      >
        {label}
      </Text>
      <TextInput
        placeholderTextColor={colors.textSecondary}
        {...textInputProps}
        multiline={multiline}
        style={[
          styles.input,
          {
            backgroundColor: colors.card,
            borderColor: hasError
              ? colors.danger
              : colors.border,
            borderRadius: radii.md,
            color: colors.textPrimary,
            fontFamily: typeScale.body.fontFamily,
            fontSize: typeScale.body.fontSize,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
          },
          multiline && styles.multiline,
        ]}
      />

      {hasError && (
        <Text
          style={[
            styles.error,
            {
              color: colors.danger,
              fontFamily: typeScale.caption.fontFamily,
              fontSize: typeScale.caption.fontSize,
              marginTop: spacing.xs,
            },
          ]}
        >
          {error}
        </Text>
      )}
      {!hasError && helperText && (
        <Text
          style={[
            styles.helper,
            {
              color: colors.textSecondary,
              fontFamily: typeScale.caption.fontFamily,
              fontSize: typeScale.caption.fontSize,
              marginTop: spacing.xs,
            },
          ]}
        >
          {helperText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  label: {},
  input: {
    borderWidth: 1,
    minHeight: 44,
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  error: {},
  helper: {},
});
