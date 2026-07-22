import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeContext";
import { BenchmarkDisc } from "@/components/BenchmarkDisc";
import { PRIORITIES, getPriorityColor } from "@/constants/priorities";

export function PriorityChipGroup({ selected, onSelect }) {
  const { theme } = useTheme();
  const { colors, spacing, radii, typeScale } = theme;

  return (
    <View style={[styles.container, { gap: spacing.sm }]}>
      {PRIORITIES.map((priority) => {
        const isActive = selected === priority;
        const chipColor = getPriorityColor(priority, colors);

        return (
          <TouchableOpacity
            key={priority}
            onPress={() => onSelect(priority)}
            activeOpacity={0.7}
            style={[
              styles.chip,
              {
                backgroundColor: isActive
                  ? chipColor + "20"
                  : colors.card,
                borderColor: isActive ? chipColor : colors.border,
                borderRadius: radii.sm,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
              },
            ]}
            accessibilityRole="radio"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Priority: ${priority}`}
          >
            <BenchmarkDisc size={10} color={chipColor} filled={isActive} />

            <Text
              style={{
                color: isActive ? chipColor : colors.textSecondary,
                fontFamily: typeScale.label.fontFamily,
                fontSize: typeScale.label.fontSize,
                marginLeft: spacing.sm,
              }}
            >
              {priority}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    minHeight: 40,
  },
});
