import React from "react";
import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme/ThemeContext";
import { QuickActionCard } from "./QuickActionCard";

export function QuickActionsGrid() {
  const router = useRouter();
  const { theme } = useTheme();
  const { colors } = theme;

  const actions = [
    {
      label: "New Survey",
      subtitle: "Create a new survey",
      icon: "clipboard",
      iconColor: colors.primary,
      badgeBg: colors.primary + "26", // roughly 15% opacity
      onPress: () => router.push("/(drawer)/(tabs)/new-survey"),
    },
    {
      label: "Camera",
      subtitle: "Capture a photo",
      icon: "camera",
      iconColor: colors.warning,
      badgeBg: colors.warning + "26",
      onPress: () => router.push("/(drawer)/camera"),
    },
    {
      label: "Location",
      subtitle: "View current location",
      icon: "map-pin",
      iconColor: colors.success,
      badgeBg: colors.success + "26",
      onPress: () => router.push("/(drawer)/location"),
    },
    {
      label: "Contacts",
      subtitle: "View contacts",
      icon: "users",
      iconColor: colors.danger,
      badgeBg: colors.danger + "26",
      onPress: () => router.push("/(drawer)/contacts"),
    },
  ];

  return (
    <View style={styles.grid}>
      <View style={styles.row}>
        <QuickActionCard {...actions[0]} />
        <QuickActionCard {...actions[1]} />
      </View>
      <View style={styles.row}>
        <QuickActionCard {...actions[2]} />
        <QuickActionCard {...actions[3]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
});
