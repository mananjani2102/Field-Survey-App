import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, Alert, StyleSheet, Image } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme/ThemeContext";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { BenchmarkDisc } from "@/components/BenchmarkDisc";
import { useSurveys } from "@/providers/SurveyProvider";
import { PriorityChipGroup } from "./PriorityChipGroup";
import { DescriptionField } from "./DescriptionField";
import { DatePickerField } from "./DatePickerField";
import { useSurveyValidation } from "../hooks/useSurveyValidation";
import { SuccessModal } from "@/components/SuccessModal";

export function SurveyFormContent({ isEditing = false }) {
  const router = useRouter();
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;
  const { draft, updateDraft, submitDraft } = useSurveys();
  const { validate } = useSurveyValidation();
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);

  const handleContinueToCamera = useCallback(() => {
    const result = validate(draft);
    setErrors(result.errors);

    if (!result.isValid) {
      Alert.alert(
        "Missing Information",
        "Please fill in all required fields before continuing.",
      );
      return;
    }

    if (isEditing) {
      router.back();
    } else {
      router.push("/(drawer)/camera");
    }
  }, [draft, validate, isEditing, router]);

  const handleSubmit = useCallback(async () => {
    const result = validate(draft);
    setErrors(result.errors);

    if (!result.isValid) {
      Alert.alert(
        "Missing Information",
        "Please fill in all required fields before submitting.",
      );
      return;
    }

    await submitDraft();
    setShowSuccess(true);
  }, [draft, validate, submitDraft]);

  const handleSuccessDismiss = () => {
    setShowSuccess(false);
    router.replace("/(drawer)/(tabs)/dashboard");
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{
        padding: spacing.lg,
        paddingBottom: spacing.xxxl,
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {}
      <Card style={{ marginBottom: spacing.lg }}>
        <View style={styles.idRow}>
          <BenchmarkDisc size={14} />
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginLeft: spacing.sm,
            }}
          >
            Survey ID
          </Text>
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typeScale.data.fontFamily,
              fontSize: typeScale.data.fontSize,
              letterSpacing: typeScale.data.letterSpacing,
              marginLeft: spacing.sm,
            }}
          >
            {draft.id}
          </Text>
        </View>
      </Card>

      {}
      <Input
        label="Site Name *"
        value={draft.siteName}
        onChangeText={(text) => updateDraft({ siteName: text })}
        placeholder="e.g. Rajiv Gandhi Technology Park"
        error={errors.siteName}
        autoCorrect={false}
      />

      {}
      <Input
        label="Client Name *"
        value={draft.clientName}
        onChangeText={(text) => updateDraft({ clientName: text })}
        placeholder="e.g. Metro Rail Corporation"
        error={errors.clientName}
        autoCorrect={false}
      />

      {}
      <DescriptionField
        value={draft.description}
        onChange={(text) => updateDraft({ description: text })}
        error={errors.description}
      />

      {}
      <View style={{ marginBottom: spacing.lg }}>
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typeScale.label.fontFamily,
            fontSize: typeScale.label.fontSize,
            marginBottom: spacing.sm,
          }}
        >
          Priority *
        </Text>
        <PriorityChipGroup
          selected={draft.priority}
          onSelect={(priority) => updateDraft({ priority })}
        />
      </View>

      {}
      <DatePickerField
        value={draft.date}
        onChange={(date) => updateDraft({ date })}
        error={errors.date}
      />

      {}
      {(draft.photoUri || draft.location || draft.contact) && (
        <Card style={{ marginBottom: spacing.lg }}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginBottom: spacing.sm,
            }}
          >
            Attached Data
          </Text>
          {draft.photoUri && (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: spacing.xs }}>
              <Image 
                source={{ uri: draft.photoUri }} 
                style={{ width: 60, height: 60, borderRadius: 8, marginRight: spacing.md }} 
                resizeMode="cover" 
              />
              <Text
                style={{
                  color: colors.success,
                  fontFamily: typeScale.caption.fontFamily,
                  fontSize: typeScale.caption.fontSize,
                }}
              >
                ✓ Photo captured
              </Text>
            </View>
          )}
          {draft.location && (
            <Text
              style={{
                color: colors.success,
                fontFamily: typeScale.caption.fontFamily,
                fontSize: typeScale.caption.fontSize,
                marginTop: spacing.xs,
              }}
            >
              ✓ Location tagged
            </Text>
          )}
          {draft.contact && (
            <Text
              style={{
                color: colors.success,
                fontFamily: typeScale.caption.fontFamily,
                fontSize: typeScale.caption.fontSize,
                marginTop: spacing.xs,
              }}
            >
              ✓ Contact: {draft.contact.name}
            </Text>
          )}
        </Card>
      )}

      {}
      <View style={{ gap: spacing.md }}>
        <Button
          label="Submit Survey"
          onPress={handleSubmit}
          fullWidth
        />
        {!isEditing && (
          <Button
            label={draft.photoUri ? "Retake Photo" : "Open Camera"}
            onPress={handleContinueToCamera}
            variant="secondary"
            fullWidth
          />
        )}
      </View>
      <SuccessModal 
        visible={showSuccess} 
        onDismiss={handleSuccessDismiss} 
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  idRow: {
    flexDirection: "row",
    alignItems: "center",
  },
});
