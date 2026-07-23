import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { Card } from "@/components/Card";
import { useNotifications } from "@/providers/NotificationProvider";
import { formatDate } from "@/utils/date";

function getNotificationIcon(type) {
  switch (type) {
    case "survey":
      return "clipboard";
    case "profile":
      return "user";
    case "location":
      return "map-pin";
    case "camera":
      return "camera";
    default:
      return "bell";
  }
}

export default function NotificationsScreen() {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearAllNotifications,
    deleteNotification,
  } = useNotifications();

  const [activeTab, setActiveTab] = useState("All"); // "All" | "Unread"

  const filteredNotifications = useMemo(() => {
    if (activeTab === "Unread") {
      return notifications.filter((n) => !n.read);
    }
    return notifications;
  }, [notifications, activeTab]);

  const handleClearAll = () => {
    if (notifications.length === 0) return;
    Alert.alert(
      "Clear Notifications",
      "Are you sure you want to clear all notifications?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: clearAllNotifications,
        },
      ],
    );
  };

  const renderNotification = ({ item }) => {
    const iconName = getNotificationIcon(item.type);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => markAsRead(item.id)}
        style={[
          styles.cardWrapper,
          { marginBottom: spacing.md },
        ]}
      >
        <Card
          style={[
            styles.cardContent,
            !item.read && {
              borderLeftWidth: 4,
              borderLeftColor: colors.primary,
            },
          ]}
        >
          <View style={styles.row}>
            <View
              style={[
                styles.iconContainer,
                {
                  backgroundColor: !item.read
                    ? colors.primary + "20"
                    : colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Feather
                name={iconName}
                size={20}
                color={!item.read ? colors.primary : colors.textSecondary}
              />
            </View>

            <View style={styles.textContainer}>
              <View style={styles.titleRow}>
                <Text
                  style={{
                    color: colors.textPrimary,
                    fontFamily: typeScale.body.fontFamily,
                    fontSize: typeScale.body.fontSize,
                    fontWeight: !item.read ? "bold" : "500",
                    flex: 1,
                  }}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <TouchableOpacity
                  onPress={() => deleteNotification(item.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Feather
                    name="x"
                    size={16}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: typeScale.body.fontFamily,
                  fontSize: 14,
                  marginTop: spacing.xs,
                  lineHeight: 20,
                }}
              >
                {item.message}
              </Text>

              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: typeScale.caption.fontFamily,
                  fontSize: 12,
                  marginTop: spacing.sm,
                }}
              >
                {formatDate(item.time)}
              </Text>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <AppHeader
        title="Notifications"
        rightIcon="trash-2"
        onRightPress={handleClearAll}
      />

      {/* FILTER TABS AND ACTIONS */}
      <View style={[styles.filterBar, { paddingHorizontal: spacing.lg, marginVertical: spacing.md }]}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === "All" && { backgroundColor: colors.primary },
            ]}
            onPress={() => setActiveTab("All")}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === "All" ? colors.primaryForeground : colors.textSecondary },
              ]}
            >
              All ({notifications.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === "Unread" && { backgroundColor: colors.primary },
            ]}
            onPress={() => setActiveTab("Unread")}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === "Unread" ? colors.primaryForeground : colors.textSecondary },
              ]}
            >
              Unread ({unreadCount})
            </Text>
          </TouchableOpacity>
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllAsRead}>
            <Text style={{ color: colors.primary, fontSize: 13, fontWeight: "600" }}>
              Mark all read
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* NOTIFICATIONS LIST */}
      {filteredNotifications.length === 0 ? (
        <EmptyState
          title="No Notifications"
          message={
            activeTab === "Unread"
              ? "You have read all your notifications."
              : "Notifications about your surveys and profile will appear here."
          }
        />
      ) : (
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item.id}
          renderItem={renderNotification}
          contentContainerStyle={{
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.xxxl,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  cardWrapper: {
    borderRadius: 12,
  },
  cardContent: {
    padding: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  filterBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tabContainer: {
    flexDirection: "row",
    gap: 8,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
