import React, { memo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { getRelativeTime } from "@/utils/date";

function RecentSurveyRowInner({ survey }) {
  const router = useRouter();
  const { theme } = useTheme();
  const { colors } = theme;

  const handlePress = () => {
    router.push(`/survey/${survey.id}`);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={[styles.card, { backgroundColor: colors.card }]}
      accessibilityRole="button"
      accessibilityLabel={`View survey: ${survey.siteName}`}
    >
      <View style={styles.leftCluster}>
        <View style={[styles.iconBadge, { backgroundColor: colors.success + "26" }]}>
          <Feather name="clipboard" size={18} color={colors.success} />
        </View>
        <View style={styles.textContent}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {survey.siteName}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
            {survey.clientName}
          </Text>
        </View>
      </View>

      <View style={styles.rightCluster}>
        <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
          {getRelativeTime(survey.createdAt)}
        </Text>
        <Feather name="chevron-right" size={16} color={colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );
}

export const RecentSurveyRow = memo(RecentSurveyRowInner);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  leftCluster: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  textContent: {
    marginLeft: 12,
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
  },
  rightCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timestamp: {
    fontSize: 13,
  },
});
