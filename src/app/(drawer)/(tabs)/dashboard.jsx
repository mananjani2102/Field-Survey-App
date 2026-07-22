import React from "react";
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Feather } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { LoadingState } from "@/components/LoadingState";
import { useSurveys } from "@/providers/SurveyProvider";
import { useProfile } from "@/providers/ProfileProvider";
import { useNotifications } from "@/providers/NotificationProvider";
import { useRouter } from "expo-router";
import { useGreeting } from "@/features/dashboard/hooks/useGreeting";
import { useTodaysSurveyCount } from "@/features/dashboard/hooks/useTodaysSurveyCount";
import { StatsCard } from "@/features/dashboard/components/StatsCard";
import { StudentDetailsCard } from "@/features/dashboard/components/StudentDetailsCard";
import { QuickActionsGrid } from "@/features/dashboard/components/QuickActionsGrid";
import { RecentSurveysSection } from "@/features/dashboard/components/RecentSurveysSection";

export default function DashboardScreen() {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const { isHydrated } = useSurveys();
  const { profile } = useProfile();
  const { unreadCount } = useNotifications();
  const router = useRouter();
  const greeting = useGreeting();
  const todayCount = useTodaysSurveyCount();

  if (!isHydrated) {
    return <LoadingState message="Loading surveys..." />;
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <AppHeader
        title="Dashboard"
        titleAlign="left"
        showLogo={false}
        rightComponent={
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.bellButton}
              accessibilityLabel="Notifications"
              onPress={() => router.push("/(drawer)/notifications")}
            >
              <Feather name="bell" size={22} color={colors.textPrimary} />
              {unreadCount > 0 && (
                <View style={[styles.notificationBadge, { backgroundColor: colors.primary }]} />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity accessibilityLabel="Profile" onPress={() => router.push("/profile")}>
              <View style={styles.avatarPlaceholder}>
                {profile?.photoUri ? (
                  <Image source={{ uri: profile.photoUri }} style={styles.avatarImage} />
                ) : (
                  <Text style={[styles.avatarText, { color: colors.textPrimary }]}>
                    {profile?.name ? profile.name.charAt(0).toUpperCase() : "U"}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          </View>
        }
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          padding: spacing.lg,
          paddingBottom: spacing.xxxl,
        }}
        showsVerticalScrollIndicator={false}
      >
        {}
        <Text
          style={{
            color: colors.textSecondary,
            fontSize: 15,
          }}
        >
          {greeting},
        </Text>
        <Text
          style={{
            color: colors.textPrimary,
            fontSize: 28,
            fontWeight: "bold",
            marginTop: 4,
          }}
          numberOfLines={1}
        >
          {profile?.name || "Set up your profile"}
        </Text>
        <Text
          style={{
            color: colors.textSecondary,
            fontSize: 14,
            marginTop: 4,
          }}
        >
          Let&apos;s make today productive
        </Text>
        <View
          style={{
            width: 24,
            height: 3,
            borderRadius: 2,
            backgroundColor: colors.primary,
            marginTop: 8,
            marginBottom: spacing.xl,
          }}
        />

        {}
        <StudentDetailsCard />

        {}
        <View style={{ marginTop: spacing.lg }}>
          <StatsCard count={todayCount} goal={5} />
        </View>

        {}
        <View style={{ marginTop: spacing.xl }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md }}>
            <Text
              style={{
                color: colors.textPrimary,
                fontSize: 20,
                fontWeight: "bold",
              }}
            >
              Quick Actions
            </Text>
            <TouchableOpacity
              style={{ flexDirection: "row", alignItems: "center" }}
              onPress={() => router.push("/(drawer)/(tabs)/history")}
            >
              <Text style={{ color: colors.primary, fontSize: 14, fontWeight: "600", marginRight: 2 }}>View all</Text>
              <Feather name="chevron-right" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
          <QuickActionsGrid />
        </View>

        {}
        <View style={{ marginTop: spacing.xl }}>
          <RecentSurveysSection />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  bellButton: {
    position: "relative",
    padding: 4,
  },
  notificationBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#9B7FE8",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarText: {
    fontSize: 14,
    fontWeight: "bold",
  },
});
