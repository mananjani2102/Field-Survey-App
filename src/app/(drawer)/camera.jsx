import React, { useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Linking from "expo-linking";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/Button";
import { BenchmarkSpinner } from "@/components/BenchmarkDisc";
import { useSurveys } from "@/providers/SurveyProvider";
import { useNotifications } from "@/providers/NotificationProvider";
import { useRouter } from "expo-router";
import { formatCaptureTimestamp } from "@/utils/date";
import { ActionSheetModal } from "@/components/ActionSheetModal";

const SHUTTER_SIZE = 72;
const SHUTTER_INNER = 60;

export default function CameraScreen() {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;
  const { draft, updateDraft } = useSurveys();
  const { addNotification } = useNotifications();
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [facing, setFacing] = useState("back");
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);

  const photoUri = draft.photoUri;
  const photoCapturedAt = draft.photoCapturedAt;

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || isCapturing) return;

    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        skipProcessing: Platform.OS === "android",
      });
      if (photo) {
        const capturedAt = new Date().toISOString();
        updateDraft({
          photoUri: photo.uri,
          photoCapturedAt: capturedAt,
        });

        addNotification({
          title: "Photo Attached",
          message: "Field site inspection photo captured and attached to draft.",
          type: "camera",
        });
      }
    } catch {
      Alert.alert("Error", "Failed to capture photo. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, updateDraft, addNotification]);

  const handleRetake = useCallback(() => {
    updateDraft({ photoUri: null, photoCapturedAt: null });
  }, [updateDraft]);

  const handleConfirmDelete = useCallback(() => {
    updateDraft({ photoUri: null, photoCapturedAt: null });
  }, [updateDraft]);

  if (permission && !permission.granted && !permission.canAskAgain) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <AppHeader title="Camera" />
        <View style={[styles.center, { padding: spacing.xxl }]}>
          <Feather name="camera-off" size={48} color={colors.textSecondary} />
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typeScale.h2.fontFamily,
              fontSize: typeScale.h2.fontSize,
              marginTop: spacing.xl,
              textAlign: "center",
            }}
          >
            Camera Access Denied
          </Text>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.body.fontFamily,
              fontSize: typeScale.body.fontSize,
              marginTop: spacing.sm,
              textAlign: "center",
              maxWidth: 280,
            }}
          >
            Please enable camera access in your device settings to capture
            inspection photos.
          </Text>
          <View style={{ marginTop: spacing.xl }}>
            <Button
              label="Open Settings"
              onPress={() => Linking.openSettings()}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission || !permission.granted) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <AppHeader title="Camera" />
        <View style={[styles.center, { padding: spacing.xxl }]}>
          <Feather name="camera" size={48} color={colors.primary} />
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typeScale.h2.fontFamily,
              fontSize: typeScale.h2.fontSize,
              marginTop: spacing.xl,
              textAlign: "center",
            }}
          >
            Camera Permission Required
          </Text>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.body.fontFamily,
              fontSize: typeScale.body.fontSize,
              marginTop: spacing.sm,
              textAlign: "center",
              maxWidth: 280,
            }}
          >
            We need camera access to capture site inspection photos for your
            surveys.
          </Text>
          <View style={{ marginTop: spacing.xl }}>
            <Button label="Grant Access" onPress={requestPermission} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (photoUri && photoCapturedAt) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <AppHeader title="Photo Preview" />
        <View style={styles.previewContainer}>
          <Image
            source={{ uri: photoUri }}
            style={styles.previewImage}
            resizeMode="cover"
          />

          {}
          <View style={styles.timestampScrim}>
            <Text
              style={{
                color: "#F3EFE7",
                fontFamily: typeScale.data.fontFamily,
                fontSize: typeScale.data.fontSize,
                letterSpacing: typeScale.data.letterSpacing,
              }}
            >
              {formatCaptureTimestamp(photoCapturedAt)}
            </Text>
          </View>
        </View>
        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          <Button
            label="Save & Continue"
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.push("/(drawer)/(tabs)/new-survey");
              }
            }}
            fullWidth
          />
          <View style={{ flexDirection: "row", gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Button label="Retake" onPress={handleRetake} variant="secondary" fullWidth />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Delete" onPress={() => setShowDeleteSheet(true)} variant="destructive" fullWidth />
            </View>
          </View>
        </View>

        <ActionSheetModal
          visible={showDeleteSheet}
          onClose={() => setShowDeleteSheet(false)}
          title="Delete Photo?"
          subtitle="Are you sure you want to delete this inspection photo?"
          options={[
            {
              label: "Delete Photo",
              subtitle: "Permanently remove this captured photo",
              icon: "trash-2",
              destructive: true,
              onPress: handleConfirmDelete,
            },
          ]}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <AppHeader title="Capture Photo" />
      <View style={styles.cameraContainer}>
        {}
        {!isCameraReady && (
          <View style={styles.loadingOverlay}>
            <BenchmarkSpinner size={40} />
          </View>
        )}
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
          onCameraReady={() => setIsCameraReady(true)}
        />

        {}
        {isCameraReady && (
          <View style={styles.shutterArea}>
            <TouchableOpacity
              onPress={handleCapture}
              disabled={isCapturing}
              activeOpacity={0.7}
              style={[
                styles.shutterOuter,
                { borderColor: colors.warning },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Capture photo"
            >
              <View
                style={[
                  styles.shutterInner,
                  {
                    backgroundColor: isCapturing
                      ? colors.textSecondary
                      : colors.warning,
                  },
                ]}
              />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.flipButton}
              onPress={() => setFacing(f => f === "back" ? "front" : "back")}
              accessibilityLabel="Flip camera"
            >
              <Feather name="refresh-ccw" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraContainer: { flex: 1, position: "relative" },
  camera: { flex: 1 },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    zIndex: 10,
  },
  shutterArea: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  flipButton: {
    position: "absolute",
    right: 40,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterOuter: {
    width: SHUTTER_SIZE,
    height: SHUTTER_SIZE,
    borderRadius: SHUTTER_SIZE / 2,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: {
    width: SHUTTER_INNER,
    height: SHUTTER_INNER,
    borderRadius: SHUTTER_INNER / 2,
  },
  previewContainer: { flex: 1, position: "relative" },
  previewImage: { flex: 1 },
  timestampScrim: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  previewActions: {
    flexDirection: "row",
    justifyContent: "center",
  },
});
