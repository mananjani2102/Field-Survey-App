import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Card } from "@/components/Card";
import Svg, { Circle } from "react-native-svg";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";

export function StatsCard({ count = 0, goal = 5, percentComplete }) {
  const { theme } = useTheme();
  const { colors } = theme;

  const percentage = percentComplete ?? (goal > 0 ? Math.min(Math.max((count / goal) * 100, 0), 100) : 0);

  const size = 90;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <Card style={[styles.card, { backgroundColor: colors.card }]}>
      {/* LEFT: Circular Progress Ring */}
      <View style={styles.ringContainer}>
        <Svg width={size} height={size}>
          {/* Background Track */}
          <Circle
            stroke={colors.border}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress Arc */}
          <Circle
            stroke={colors.primary}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.percentageContainer}>
          <Text style={[styles.percentageText, { color: colors.textPrimary }]}>{Math.round(percentage)}%</Text>
        </View>
      </View>

      {/* MIDDLE: Text Content */}
      <View style={styles.textSection}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Surveys Completed Today</Text>
        <Text style={[styles.countValue, { color: colors.textPrimary }]}>{count}</Text>
        <Text style={[styles.encouragementText, { color: colors.primary }]}>
          {count === 0 ? "Start your first survey" : count >= goal ? "Daily goal reached!" : "Keep going!"}
        </Text>
      </View>

      {/* RIGHT: Decorative Icon */}
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="clipboard-check-outline"
          size={48}
          color={colors.textSecondary}
          style={styles.decorativeIcon}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 18,
    borderRadius: 18,
  },
  ringContainer: {
    position: "relative",
    width: 90,
    height: 90,
    alignItems: "center",
    justifyContent: "center",
  },
  percentageContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  percentageText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  textSection: {
    flex: 1,
    marginLeft: 16,
    flexDirection: "column",
  },
  label: {
    fontSize: 13,
  },
  countValue: {
    fontSize: 24,
    fontWeight: "bold",
    marginVertical: 4,
  },
  encouragementText: {
    fontSize: 13,
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  decorativeIcon: {
    opacity: 0.35,
  },
});
