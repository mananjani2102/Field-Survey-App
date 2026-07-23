import React, { useState, useCallback } from "react";
import { View, Text, Image, ScrollView, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { BenchmarkDisc } from "@/components/BenchmarkDisc";
import { LoadingState } from "@/components/LoadingState";
import { useSurveys } from "@/providers/SurveyProvider";
import { getPriorityColor } from "@/constants/priorities";
import { formatDate, formatCaptureTimestamp } from "@/utils/date";
import { ActionSheetModal } from "@/components/ActionSheetModal";

function MissingPlaceholder({ label }) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;

  return (
    <View style={[styles.missingRow, { paddingVertical: spacing.sm }]}>
      <Feather name="minus-circle" size={16} color={colors.textSecondary} />
      <Text
        style={{
          color: colors.textSecondary,
          fontFamily: typeScale.body.fontFamily,
          fontSize: typeScale.body.fontSize,
          marginLeft: spacing.sm,
        }}
      >
        {label} — Not added
      </Text>
    </View>
  );
}

export default function SurveyPreviewScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const { colors, spacing, typeScale, radii } = theme;
  const { getSurveyById, draft, submitDraft, deleteSurvey } = useSurveys();

  const survey = getSurveyById(id ?? "") ?? (id === draft.id ? draft : null);

  const handleSubmit = useCallback(async () => {
    if (!survey) return;
    // Re-validate required fields
    if (
      !survey.siteName || !String(survey.siteName).trim() ||
      !survey.clientName || !String(survey.clientName).trim() ||
      !survey.description || !String(survey.description).trim()
    ) {
      Alert.alert(
        "Missing Fields",
        "Please fill in all required fields before submitting.",
      );
      return;
    }
    await submitDraft();
    Alert.alert("Success", "Survey submitted successfully!");
    router.replace("/(drawer)/(tabs)/dashboard");
  }, [survey, submitDraft, router]);

  const [showDeleteSheet, setShowDeleteSheet] = useState(false);

  const handleConfirmDelete = useCallback(async () => {
    if (!survey) return;
    await deleteSurvey(survey.id);
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(drawer)/(tabs)/dashboard");
    }
  }, [survey, deleteSurvey, router]);

  if (!survey) {
    return <LoadingState message="Survey not found" />;
  }

  const priorityColor = getPriorityColor(survey.priority, colors);
  const isDraft = survey.status === "Draft";

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <AppHeader
        title="Survey Details"
        rightIcon="edit-2"
        onRightPress={() => {
          if (isDraft) {
            router.push("/(drawer)/(tabs)/new-survey");
          }
        }}
        rightLabel="Edit survey"
      />

      <ScrollView
        contentContainerStyle={{
          padding: spacing.lg,
          paddingBottom: spacing.xxxl,
        }}
        showsVerticalScrollIndicator={false}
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
              {survey.id}
            </Text>
            <View style={{ flex: 1 }} />
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: isDraft
                    ? colors.primary + "20"
                    : colors.success + "20",
                  borderRadius: radii.sm,
                  paddingHorizontal: spacing.sm,
                  paddingVertical: spacing.xs,
                },
              ]}
            >
              <Text
                style={{
                  color: isDraft ? colors.primary : colors.success,
                  fontFamily: typeScale.label.fontFamily,
                  fontSize: typeScale.caption.fontSize,
                }}
              >
                {survey.status}
              </Text>
            </View>
          </View>
        </Card>

        {}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginBottom: spacing.sm,
            }}
          >
            Site Details
          </Text>
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typeScale.h2.fontFamily,
              fontSize: typeScale.h2.fontSize,
            }}
          >
            {survey.siteName}
          </Text>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.body.fontFamily,
              fontSize: typeScale.body.fontSize,
              marginTop: spacing.xs,
            }}
          >
            Client: {survey.clientName}
          </Text>
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typeScale.body.fontFamily,
              fontSize: typeScale.body.fontSize,
              marginTop: spacing.md,
            }}
          >
            {survey.description}
          </Text>
          <View
            style={[styles.metaRow, { marginTop: spacing.md, gap: spacing.lg }]}
          >
            <View style={styles.metaItem}>
              <BenchmarkDisc size={10} color={priorityColor} filled />
              <Text
                style={{
                  color: priorityColor,
                  fontFamily: typeScale.label.fontFamily,
                  fontSize: typeScale.label.fontSize,
                  marginLeft: spacing.xs,
                }}
              >
                {survey.priority}
              </Text>
            </View>
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: typeScale.data.fontFamily,
                fontSize: typeScale.caption.fontSize,
                letterSpacing: typeScale.data.letterSpacing,
              }}
            >
              {formatDate(survey.date)}
            </Text>
          </View>
        </Card>

        {}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginBottom: spacing.sm,
            }}
          >
            Inspection Photo
          </Text>
          {survey.photoUri ? (
            <View>
              <Image
                source={{ uri: survey.photoUri }}
                style={[styles.photo, { borderRadius: radii.md }]}
                resizeMode="cover"
              />
              {survey.photoCapturedAt && (
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontFamily: typeScale.data.fontFamily,
                    fontSize: typeScale.caption.fontSize,
                    letterSpacing: typeScale.data.letterSpacing,
                    marginTop: spacing.sm,
                  }}
                >
                  {formatCaptureTimestamp(survey.photoCapturedAt)}
                </Text>
              )}
            </View>
          ) : (
            <MissingPlaceholder label="Photo" />
          )}
        </Card>

        {}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginBottom: spacing.sm,
            }}
          >
            Location
          </Text>
          {survey.location && typeof survey.location.latitude === "number" && typeof survey.location.longitude === "number" ? (
            <View>
              <Text
                style={{
                  color: colors.textPrimary,
                  fontFamily: typeScale.data.fontFamily,
                  fontSize: 18,
                  letterSpacing: typeScale.data.letterSpacing,
                }}
              >
                {survey.location.latitude.toFixed(6)},{" "}
                {survey.location.longitude.toFixed(6)}
              </Text>
              {survey.location.accuracy != null && typeof survey.location.accuracy === "number" && (
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontFamily: typeScale.data.fontFamily,
                    fontSize: typeScale.caption.fontSize,
                    letterSpacing: typeScale.data.letterSpacing,
                    marginTop: spacing.xs,
                  }}
                >
                  Accuracy: ±{survey.location.accuracy.toFixed(1)}m
                </Text>
              )}
            </View>
          ) : (
            <MissingPlaceholder label="Location" />
          )}
        </Card>

        {/* Contact */}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginBottom: spacing.sm,
            }}
          >
            Contact
          </Text>
          {survey.contact ? (
            <View style={styles.contactRow}>
              <BenchmarkDisc size={28} filled />
              <View style={{ marginLeft: spacing.md }}>
                <Text
                  style={{
                    color: colors.textPrimary,
                    fontFamily: typeScale.body.fontFamily,
                    fontSize: typeScale.body.fontSize,
                  }}
                >
                  {survey.contact.name || "Contact"}
                </Text>
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontFamily: typeScale.data.fontFamily,
                    fontSize: typeScale.caption.fontSize,
                    letterSpacing: typeScale.data.letterSpacing,
                  }}
                >
                  {survey.contact.phoneNumber || "No number"}
                </Text>
              </View>
            </View>
          ) : (
            <MissingPlaceholder label="Contact" />
          )}
        </Card>

        {}
        <Card style={{ marginBottom: spacing.xl }}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginBottom: spacing.sm,
            }}
          >
            Notes
          </Text>
          {survey.notes ? (
            <Text
              style={{
                color: colors.textPrimary,
                fontFamily: typeScale.body.fontFamily,
                fontSize: typeScale.body.fontSize,
              }}
            >
              {survey.notes}
            </Text>
          ) : (
            <MissingPlaceholder label="Notes" />
          )}
        </Card>

        <View style={{ gap: spacing.md }}>
          {isDraft && (
            <Button label="Submit Survey" onPress={handleSubmit} fullWidth />
          )}
          <Button
            label="Delete Survey"
            onPress={() => setShowDeleteSheet(true)}
            variant="destructive"
            fullWidth
          />
        </View>
      </ScrollView>

      <ActionSheetModal
        visible={showDeleteSheet}
        onClose={() => setShowDeleteSheet(false)}
        title="Delete Survey?"
        subtitle={`Are you sure you want to delete "${survey.siteName}"? This cannot be undone.`}
        options={[
          {
            label: "Delete Survey",
            subtitle: "Permanently delete this survey record",
            icon: "trash-2",
            destructive: true,
            onPress: handleConfirmDelete,
          },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  idRow: { flexDirection: "row", alignItems: "center" },
  statusBadge: {},
  metaRow: { flexDirection: "row", alignItems: "center" },
  metaItem: { flexDirection: "row", alignItems: "center" },
  photo: { width: "100%", height: 200 },
  contactRow: { flexDirection: "row", alignItems: "center" },
  missingRow: { flexDirection: "row", alignItems: "center" },
});
