import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Drawer, DrawerContentScrollView, DrawerItemList } from "expo-router/drawer";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { useProfile } from "@/providers/ProfileProvider";
import { useNotifications } from "@/providers/NotificationProvider";
import { useRouter } from "expo-router";

const ICON_SIZE = 20;

function CustomDrawerContent(props) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;
  const { profile } = useProfile();
  const router = useRouter();

  return (
    <DrawerContentScrollView
      {...props}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.drawerContent}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.push("/profile")}
        style={[
          styles.drawerHeader,
          {
            borderBottomColor: colors.border,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.xl,
          },
        ]}
      >
        {profile?.photoUri ? (
          <Image
            source={{ uri: profile.photoUri }}
            style={styles.drawerAvatarImage}
          />
        ) : (
          <View style={[styles.drawerAvatarPlaceholder, { backgroundColor: colors.primary }]}>
            <Text style={{ color: colors.primaryForeground, fontWeight: "bold", fontSize: 16 }}>
              {profile?.name ? profile.name.charAt(0).toUpperCase() : "U"}
            </Text>
          </View>
        )}
        <View style={{ marginLeft: spacing.md, flex: 1 }}>
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typeScale.h2.fontFamily,
              fontSize: typeScale.h2.fontSize,
              fontWeight: "600",
            }}
            numberOfLines={1}
          >
            {profile?.name || "Your Name"}
          </Text>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.caption.fontFamily,
              fontSize: typeScale.caption.fontSize,
              marginTop: spacing.xs,
            }}
            numberOfLines={1}
          >
            {profile?.rollNumber || ""}
          </Text>
        </View>
      </TouchableOpacity>

      <DrawerItemList {...props} />
    </DrawerContentScrollView>
  );
}

export default function DrawerLayout() {
  const { theme } = useTheme();
  const { colors, typeScale } = theme;
  const { unreadCount } = useNotifications();

  return (
    <Drawer
      drawerContent={CustomDrawerContent}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: colors.primary,
        drawerInactiveTintColor: colors.textSecondary,
        drawerActiveBackgroundColor: colors.card,
        drawerLabelStyle: {
          fontFamily: typeScale.body.fontFamily,
          fontSize: typeScale.body.fontSize,
        },
        drawerStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={{
          drawerLabel: "Dashboard",
          drawerIcon: ({ color }) => (
            <Feather name="grid" size={ICON_SIZE} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="notifications"
        options={{
          drawerLabel: unreadCount > 0 ? `Notifications (${unreadCount})` : "Notifications",
          drawerIcon: ({ color }) => (
            <Feather name="bell" size={ICON_SIZE} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="camera"
        options={{
          drawerLabel: "Camera",
          drawerIcon: ({ color }) => (
            <Feather name="camera" size={ICON_SIZE} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="location"
        options={{
          drawerLabel: "Location",
          drawerIcon: ({ color }) => (
            <Feather name="map-pin" size={ICON_SIZE} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="contacts"
        options={{
          drawerLabel: "Contacts",
          drawerIcon: ({ color }) => (
            <Feather name="users" size={ICON_SIZE} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="clipboard"
        options={{
          drawerLabel: "Clipboard",
          drawerIcon: ({ color }) => (
            <Feather name="clipboard" size={ICON_SIZE} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="settings"
        options={{
          drawerLabel: "Settings",
          drawerIcon: ({ color }) => (
            <Feather name="settings" size={ICON_SIZE} color={color} />
          ),
        }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawerContent: {
    flex: 1,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
  },
  drawerAvatarPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  drawerAvatarImage: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
});
