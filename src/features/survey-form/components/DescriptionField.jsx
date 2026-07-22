import React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeContext";

const MAX_CHARS = 500;

export function DescriptionField({ value, onChange, error }) {
  const { theme } = useTheme();
  const { colors, spacing, radii, typeScale } = theme;

  const safeValue = typeof value === "string" ? value : "";
  const charCount = safeValue.length;
  const isNearLimit = charCount > MAX_CHARS * 0.9;

  return (
    <View style={{ marginBottom: spacing.lg }}>
      <Text
        style={{
          color: colors.textSecondary,
          fontFamily: typeScale.label.fontFamily,
          fontSize: typeScale.label.fontSize,
          marginBottom: spacing.xs,
        }}
      >
        Description
      </Text>
      <TextInput
        value={safeValue}
        onChangeText={(text) => {
          if (text.length <= MAX_CHARS) {
            onChange(text);
          }
        }}
        multiline
        numberOfLines={4}
        placeholder="Describe the survey site and objectives..."
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          {
            backgroundColor: colors.card,
            borderColor: error ? colors.danger : colors.border,
            borderRadius: radii.md,
            color: colors.textPrimary,
            fontFamily: typeScale.body.fontFamily,
            fontSize: typeScale.body.fontSize,
            padding: spacing.md,
          },
        ]}
      />

      {}
      <View style={[styles.footer, { marginTop: spacing.xs }]}>
        {error ? (
          <Text
            style={{
              color: colors.danger,
              fontFamily: typeScale.caption.fontFamily,
              fontSize: typeScale.caption.fontSize,
            }}
          >
            {error}
          </Text>
        ) : (
          <View />
        )}
        <Text
          style={{
            color: isNearLimit
              ? colors.warning
              : colors.textSecondary,
            fontFamily: typeScale.data.fontFamily,
            fontSize: typeScale.caption.fontSize,
            letterSpacing: typeScale.data.letterSpacing,
          }}
        >
          {charCount}/{MAX_CHARS}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    minHeight: 100,
    textAlignVertical: "top",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
