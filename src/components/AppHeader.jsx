import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { useTheme } from "@/theme/ThemeContext";
import { BenchmarkDisc } from "./BenchmarkDisc";

const ICON_SIZE = 22;
const TAP_TARGET = 44;

export function AppHeader({
  title,
  rightIcon,
  onRightPress,
  rightLabel,
  showMenu = true,
  titleAlign = "center",
  showLogo = true,
  rightComponent,
}) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;
  const navigation = useNavigation();

  const openDrawer = () => {
    try {
      if (typeof navigation.openDrawer === "function") {
        navigation.openDrawer();
      } else if (navigation.dispatch) {
        navigation.dispatch({ type: "OPEN_DRAWER" });
      }
    } catch (err) {
      console.log("Could not open drawer:", err);
    }
  };

  const isLeftAlign = titleAlign === "left";

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
          paddingHorizontal: spacing.lg,
        },
      ]}
    >
      <View style={[styles.leftSection, isLeftAlign && { flex: 1 }]}>
        {showMenu ? (
          <TouchableOpacity
            onPress={openDrawer}
            style={[styles.iconButton, isLeftAlign && { marginLeft: -12 }]}
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
          >
            <Feather name="menu" size={ICON_SIZE} color={colors.textSecondary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconButton} />
        )}

        {isLeftAlign && (
          <View style={styles.leftTitleContainer}>
            {showLogo && <BenchmarkDisc size={18} />}
            <Text
              style={[
                styles.title,
                {
                  color: colors.textPrimary,
                  fontSize: 18,
                  fontWeight: "bold",
                  marginLeft: showLogo ? spacing.sm : 0,
                },
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
          </View>
        )}
      </View>

      {!isLeftAlign && (
        <View style={styles.center}>
          {showLogo && <BenchmarkDisc size={18} />}
          <Text
            style={[
              styles.title,
              {
                color: colors.textPrimary,
                fontFamily: typeScale.h2.fontFamily,
                fontSize: 17,
                lineHeight: 22,
                marginLeft: showLogo ? spacing.sm : 0,
              },
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>
      )}

      <View style={styles.rightSection}>
        {rightComponent ? (
          rightComponent
        ) : rightIcon && onRightPress ? (
          <TouchableOpacity
            onPress={onRightPress}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel={rightLabel ?? "Action"}
          >
            <Feather
              name={rightIcon}
              size={ICON_SIZE}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconButton} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    borderBottomWidth: 1,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  leftTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 4,
  },
  iconButton: {
    width: TAP_TARGET,
    height: TAP_TARGET,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  title: {},
});
