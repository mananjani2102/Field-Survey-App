import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme/ThemeContext";
import { useSurveys } from "@/providers/SurveyProvider";
import { EmptyState } from "@/components/EmptyState";
import { RecentSurveyRow } from "./RecentSurveyRow";
import { Feather } from "@expo/vector-icons";

const MAX_RECENT = 3;

export function RecentSurveysSection() {
  const router = useRouter();
  const { theme } = useTheme();
  const { colors } = theme;
  const { surveys } = useSurveys();

  const recentSurveys = surveys.slice(0, MAX_RECENT);

  if (surveys.length === 0) {
    return (
      <EmptyState
        title="No inspections yet"
        message="Start your first inspection to see it here"
        actionLabel="New Survey"
        onAction={() => router.push("/(drawer)/(tabs)/new-survey")}
      />
    );
  }

  return (
    <View>
      {/* HEADER */}
      <View style={styles.header}>
        <Text
          style={{
            color: colors.textPrimary,
            fontSize: 20,
            fontWeight: "bold",
          }}
        >
          Recent Surveys
        </Text>
        {surveys.length > 0 && (
          <TouchableOpacity
            style={{ flexDirection: "row", alignItems: "center" }}
            onPress={() => router.push("/(drawer)/(tabs)/history")}
            accessibilityRole="button"
            accessibilityLabel="View all surveys"
          >
            <Text style={{ color: colors.primary, fontSize: 14, fontWeight: "600", marginRight: 2 }}>
              View all
            </Text>
            <Feather name="chevron-right" size={16} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* LIST */}
      {recentSurveys.map((survey) => (
        <RecentSurveyRow key={survey.id} survey={survey} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
});
