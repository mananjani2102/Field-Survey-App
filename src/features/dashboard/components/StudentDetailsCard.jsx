import React from "react";
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import { useTheme } from "@/theme/ThemeContext";
import { Card } from "@/components/Card";
import { useProfile } from "@/providers/ProfileProvider";
import { useTodaysSurveyCount } from "@/features/dashboard/hooks/useTodaysSurveyCount";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export function StudentDetailsCard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { profile } = useProfile();
  const todayCount = useTodaysSurveyCount();

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <Card style={[styles.card, { backgroundColor: colors.card }]}>
      {/* TOP ROW */}
      <View style={styles.topRow}>
        <View style={styles.leftCluster}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            {profile?.photoUri ? (
              <Image source={{ uri: profile.photoUri }} style={styles.avatarImage} />
            ) : (
              <Text style={[styles.avatarText, { color: colors.primaryForeground }]}>{getInitials(profile?.name)}</Text>
            )}
          </View>
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.textPrimary }]} numberOfLines={1}>
              {profile?.name || "Your Name"}
            </Text>
            <View style={[styles.rollBadge, { backgroundColor: colors.primary + "26" }]}>
              <Text style={[styles.rollText, { color: colors.primary }]}>{profile?.rollNumber || "N/A"}</Text>
            </View>
          </View>
        </View>

        <Pressable
          style={styles.viewProfileBtn}
          onPress={() => router.push("/profile")}
        >
          <Text style={[styles.viewProfileText, { color: colors.textPrimary }]}>View Profile</Text>
          <Feather name="chevron-right" size={14} color={colors.textPrimary} />
        </Pressable>
      </View>

      {/* DIVIDER */}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* BOTTOM ROW */}
      <View style={styles.bottomRow}>
        {/* Column 1: Course */}
        <View style={styles.column}>
          <View style={styles.colHeader}>
            <View style={[styles.iconBadge, { backgroundColor: colors.border }]}>
              <Ionicons name="school-outline" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.colLabel, { color: colors.textSecondary }]}>Course</Text>
          </View>
          <Text style={[styles.colValue, { color: colors.textPrimary }]} numberOfLines={2}>
            {profile?.course || "N/A"}
          </Text>
        </View>

        <View style={[styles.verticalDivider, { backgroundColor: colors.border }]} />

        {/* Column 2: College */}
        <View style={styles.column}>
          <View style={styles.colHeader}>
            <View style={[styles.iconBadge, { backgroundColor: colors.border }]}>
              <Ionicons name="business-outline" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.colLabel, { color: colors.textSecondary }]}>College</Text>
          </View>
          <Text style={[styles.colValue, { color: colors.textPrimary }]} numberOfLines={2}>
            {profile?.college || "N/A"}
          </Text>
        </View>

        <View style={[styles.verticalDivider, { backgroundColor: colors.border }]} />

        {/* Column 3: Surveys Today */}
        <View style={styles.column}>
          <View style={styles.colHeader}>
            <View style={[styles.iconBadge, { backgroundColor: colors.border }]}>
              <Feather name="clipboard" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.colLabel, { color: colors.textSecondary }]}>Surveys Today</Text>
          </View>
          <View style={styles.surveyCountContainer}>
            <Text style={[styles.colValueLarge, { color: colors.textPrimary }]} numberOfLines={1}>
              {todayCount}
            </Text>
            <Text style={[styles.colValueSub, { color: colors.textSecondary }]}>Completed</Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 18,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftCluster: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "bold",
  },
  userInfo: {
    marginLeft: 12,
    flex: 1,
    justifyContent: "center",
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  rollBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  rollText: {
    fontSize: 12,
    fontWeight: "600",
  },
  viewProfileBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  viewProfileText: {
    fontSize: 13,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  column: {
    flex: 1,
  },
  verticalDivider: {
    width: 1,
    height: "100%",
    marginHorizontal: 8,
  },
  colHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 6,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  colLabel: {
    fontSize: 11,
    flex: 1,
  },
  colValue: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
  colValueLarge: {
    fontSize: 16,
    fontWeight: "bold",
  },
  colValueSub: {
    fontSize: 11,
    marginTop: 2,
  },
  surveyCountContainer: {
    flexDirection: "column",
  },
});
