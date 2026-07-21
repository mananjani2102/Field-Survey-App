import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";

const ICON_SIZE = 22;

function TabLabel({ title, focused, color, fontFamily, activeColor }) {
  return (
    <View style={styles.labelContainer}>
      <Text style={[styles.labelText, { color, fontFamily }]}>{title}</Text>
      <View style={[styles.indicator, { opacity: focused ? 1 : 0, backgroundColor: activeColor }]} />
    </View>
  );
}

export default function TabsLayout() {
  const { theme } = useTheme();
  const { colors, typeScale } = theme;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64, // Increased height to accommodate the indicator
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          tabBarLabel: (props) => (
            <TabLabel title="Dashboard" fontFamily={typeScale.caption.fontFamily} activeColor={colors.primary} {...props} />
          ),
          tabBarIcon: ({ color }) => (
            <Feather name="grid" size={ICON_SIZE} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="new-survey"
        options={{
          tabBarLabel: (props) => (
            <TabLabel title="New Survey" fontFamily={typeScale.caption.fontFamily} activeColor={colors.primary} {...props} />
          ),
          tabBarIcon: ({ color }) => (
            <Feather name="plus-circle" size={ICON_SIZE} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          tabBarLabel: (props) => (
            <TabLabel title="History" fontFamily={typeScale.caption.fontFamily} activeColor={colors.primary} {...props} />
          ),
          tabBarIcon: ({ color }) => (
            <Feather name="bar-chart-2" size={ICON_SIZE} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          tabBarLabel: (props) => (
            <TabLabel title="Profile" fontFamily={typeScale.caption.fontFamily} activeColor={colors.primary} {...props} />
          ),
          tabBarIcon: ({ color }) => (
            <Feather name="user" size={ICON_SIZE} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  labelContainer: {
    alignItems: "center",
  },
  labelText: {
    fontSize: 11,
    fontWeight: "500",
  },
  indicator: {
    width: 20,
    height: 3,
    borderRadius: 2,
    marginTop: 4,
  },
});
