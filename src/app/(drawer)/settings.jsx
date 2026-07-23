import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  AppState,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Linking from "expo-linking";
import { Camera, CameraView, getCameraPermissionsAsync } from "expo-camera";
import * as Location from "expo-location";
import * as Contacts from "expo-contacts/legacy";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { BenchmarkDisc } from "@/components/BenchmarkDisc";
import { ActionSheetModal } from "@/components/ActionSheetModal";
import { useSurveys } from "@/providers/SurveyProvider";

function PermissionRow({ label, icon, granted, onRequest }) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale, radii } = theme;

  return (
    <View
      style={[
        styles.permRow,
        {
          paddingVertical: spacing.md,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.permInfo}>
        <Feather name={icon} size={20} color={colors.textSecondary} />
        <Text
          style={{
            color: colors.textPrimary,
            fontFamily: typeScale.body.fontFamily,
            fontSize: typeScale.body.fontSize,
            marginLeft: spacing.md,
          }}
        >
          {label}
        </Text>
      </View>
      {granted ? (
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: colors.success + "20",
              borderRadius: radii.sm,
              paddingHorizontal: spacing.sm,
              paddingVertical: spacing.xs,
            },
          ]}
        >
          <Text
            style={{
              color: colors.success,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.caption.fontSize,
            }}
          >
            Granted
          </Text>
        </View>
      ) : (
        <Button label="Enable" onPress={onRequest} variant="secondary" />
      )}
    </View>
  );
}

export default function SettingsScreen() {
  const { theme, setThemeMode, mode } = useTheme();
  const { colors, spacing, typeScale } = theme;
  const { clearAllSurveys } = useSurveys();

  const [permissions, setPermissions] = useState({
    camera: false,
    location: false,
    contacts: false,
  });

  const checkPermissions = useCallback(async () => {
    let camGranted = false;
    let locGranted = false;
    let conGranted = false;

    // 1. Camera check
    try {
      if (typeof getCameraPermissionsAsync === "function") {
        const cam = await getCameraPermissionsAsync();
        camGranted = !!cam?.granted;
      } else if (CameraView && typeof CameraView.getCameraPermissionsAsync === "function") {
        const cam = await CameraView.getCameraPermissionsAsync();
        camGranted = !!cam?.granted;
      } else if (Camera && typeof Camera.getCameraPermissionsAsync === "function") {
        const cam = await Camera.getCameraPermissionsAsync();
        camGranted = !!cam?.granted;
      }
    } catch {
      camGranted = false;
    }

    // 2. Location check
    try {
      if (Location && typeof Location.getForegroundPermissionsAsync === "function") {
        const loc = await Location.getForegroundPermissionsAsync();
        locGranted = !!loc?.granted;
      }
    } catch {
      locGranted = false;
    }

    // 3. Contacts check
    try {
      if (Contacts && typeof Contacts.getPermissionsAsync === "function") {
        const con = await Contacts.getPermissionsAsync();
        conGranted = !!con?.granted;
      }
    } catch {
      conGranted = false;
    }

    setPermissions({
      camera: camGranted,
      location: locGranted,
      contacts: conGranted,
    });
  }, []);

  useEffect(() => {
    checkPermissions();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") checkPermissions();
    });
    return () => sub.remove();
  }, [checkPermissions]);

  const [showClearSheet, setShowClearSheet] = useState(false);

  const handleConfirmClear = useCallback(async () => {
    await clearAllSurveys();
  }, [clearAllSurveys]);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <AppHeader title="Settings" />
      <ScrollView
        contentContainerStyle={{
          padding: spacing.lg,
          paddingBottom: spacing.xxxl,
        }}
        showsVerticalScrollIndicator={false}
      >
        {}
        <Card style={{ marginBottom: spacing.lg }}>
          <View style={styles.themeRow}>
            <View style={styles.themeInfo}>
              <Feather
                name={mode === "light" ? "sun" : mode === "dark" ? "moon" : "smartphone"}
                size={20}
                color={colors.primary}
              />
              <Text
                style={{
                  color: colors.textPrimary,
                  fontFamily: typeScale.body.fontFamily,
                  fontSize: typeScale.body.fontSize,
                  marginLeft: spacing.md,
                }}
              >
                Theme Preference
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", marginTop: spacing.md, gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Button
                label="System"
                variant={mode === "system" ? "primary" : "secondary"}
                onPress={() => setThemeMode("system")}
                fullWidth
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Light"
                variant={mode === "light" ? "primary" : "secondary"}
                onPress={() => setThemeMode("light")}
                fullWidth
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Dark"
                variant={mode === "dark" ? "primary" : "secondary"}
                onPress={() => setThemeMode("dark")}
                fullWidth
              />
            </View>
          </View>
        </Card>

        {}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginBottom: spacing.sm,
            }}
          >
            Permissions
          </Text>
          <PermissionRow
            label="Camera"
            icon="camera"
            granted={permissions.camera}
            onRequest={() => Linking.openSettings()}
          />

          <PermissionRow
            label="Location"
            icon="map-pin"
            granted={permissions.location}
            onRequest={() => Linking.openSettings()}
          />

          <PermissionRow
            label="Contacts"
            icon="users"
            granted={permissions.contacts}
            onRequest={() => Linking.openSettings()}
          />
        </Card>

        {}
        <Card style={{ marginBottom: spacing.lg }}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginBottom: spacing.md,
            }}
          >
            Data Management
          </Text>
          <Button
            label="Clear All Survey Data"
            onPress={() => setShowClearSheet(true)}
            variant="destructive"
            fullWidth
          />
        </Card>

        {/* About Card */}
        <Card>
          <View style={styles.aboutRow}>
            <BenchmarkDisc size={28} />
            <View style={{ marginLeft: spacing.md }}>
              <Text
                style={{
                  color: colors.textPrimary,
                  fontFamily: typeScale.h2.fontFamily,
                  fontSize: typeScale.h2.fontSize,
                }}
              >
                Field Survey App
              </Text>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: typeScale.data.fontFamily,
                  fontSize: typeScale.caption.fontSize,
                  letterSpacing: typeScale.data.letterSpacing,
                  marginTop: spacing.xs,
                }}
              >
                Version 1.0.0
              </Text>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: typeScale.caption.fontFamily,
                  fontSize: typeScale.caption.fontSize,
                  marginTop: spacing.xs,
                }}
              >
                College Mini-Project — Smart Field Survey & Inspection
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>

      <ActionSheetModal
        visible={showClearSheet}
        onClose={() => setShowClearSheet(false)}
        title="Clear All Data?"
        subtitle="This will permanently delete all saved surveys and drafts. This cannot be undone."
        options={[
          {
            label: "Clear Everything",
            subtitle: "Permanently wipe all local survey records",
            icon: "trash-2",
            destructive: true,
            onPress: handleConfirmClear,
          },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  themeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  themeInfo: { flexDirection: "row", alignItems: "center" },
  permRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  permInfo: { flexDirection: "row", alignItems: "center" },
  statusBadge: {},
  aboutRow: { flexDirection: "row", alignItems: "center" },
});
