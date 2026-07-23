import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  AppState,
  ScrollView,
  TouchableOpacity,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/Card";
import { useSurveys } from "@/providers/SurveyProvider";

// ── quick‑copy row inside the grouped card ────────────────────────
function CopyableField({ label, value, icon, onCopy, showDivider }) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;
  const [copied, setCopied] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;

  const doCopy = useCallback(() => {
    if (!value) return;
    onCopy();
    setCopied(true);
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.delay(1200),
      Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => setCopied(false));
  }, [value, onCopy, opacity]);

  return (
    <>
      <TouchableOpacity
        onPress={doCopy}
        disabled={!value}
        activeOpacity={0.6}
        style={[styles.fieldRow, { paddingVertical: spacing.md + 2, paddingHorizontal: spacing.lg }]}
        accessibilityRole="button"
        accessibilityLabel={`Copy ${label}`}
      >
        <Feather
          name={icon}
          size={18}
          color={value ? colors.textSecondary : colors.textSecondary + "60"}
          style={{ marginRight: spacing.md, marginTop: 1 }}
        />

        <View style={styles.fieldContent}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.caption.fontSize,
            }}
          >
            {label}
          </Text>
          <Text
            style={{
              color: value ? colors.textPrimary : colors.textSecondary + "80",
              fontFamily: typeScale.data.fontFamily,
              fontSize: typeScale.data.fontSize,
              letterSpacing: typeScale.data.letterSpacing,
              marginTop: 2,
            }}
            numberOfLines={1}
          >
            {value || "—"}
          </Text>
        </View>

        {/* right side: copy icon or copied toast */}
        {value ? (
          copied ? (
            <Animated.View style={[styles.copiedToast, { opacity, backgroundColor: colors.success + "18" }]}>
              <Feather name="check" size={13} color={colors.success} />
              <Text style={{ color: colors.success, fontSize: 11, fontWeight: "600", marginLeft: 3 }}>
                Copied
              </Text>
            </Animated.View>
          ) : (
            <Feather name="copy" size={16} color={colors.textSecondary + "70"} />
          )
        ) : null}
      </TouchableOpacity>

      {showDivider && (
        <View style={[styles.divider, { backgroundColor: colors.border, marginLeft: spacing.lg + 18 + spacing.md }]} />
      )}
    </>
  );
}

// ── main screen ───────────────────────────────────────────────────
export default function ClipboardScreen() {
  const { theme } = useTheme();
  const { colors, spacing, typeScale } = theme;
  const { draft, updateDraft } = useSurveys();
  const [clipboardContent, setClipboardContent] = useState("");

  /* fetch system clipboard */
  const refreshClipboard = useCallback(async () => {
    try {
      const content = await Clipboard.getStringAsync();
      setClipboardContent(content);
    } catch {
      setClipboardContent("");
    }
  }, []);

  useEffect(() => {
    refreshClipboard();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") refreshClipboard();
    });
    return () => sub.remove();
  }, [refreshClipboard]);

  const copyToClipboard = useCallback(async (value) => {
    if (!value) return;
    await Clipboard.setStringAsync(value);
    setClipboardContent(value);
  }, []);

  const handlePasteNotes = useCallback(async () => {
    const content = await Clipboard.getStringAsync();
    if (content) {
      updateDraft({ notes: draft.notes ? `${draft.notes}\n${content}` : content });
      Alert.alert("Pasted", "Clipboard content added to notes.");
    } else {
      Alert.alert("Empty", "Nothing on the clipboard to paste.");
    }
  }, [draft.notes, updateDraft]);

  const handleClearClipboard = useCallback(() => {
    Alert.alert("Clear Clipboard", "This will clear the system clipboard. Continue?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          await Clipboard.setStringAsync("");
          setClipboardContent("");
        },
      },
    ]);
  }, []);

  const locationString = draft.location
    ? `${draft.location.latitude.toFixed(6)}, ${draft.location.longitude.toFixed(6)}`
    : "";

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={["top"]}>
      <AppHeader title="Clipboard" />

      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl + 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* clipboard content */}
        <Card style={{ marginBottom: spacing.xl }}>
          <View style={styles.previewHeader}>
            <Feather name="clipboard" size={16} color={colors.textSecondary} />
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: typeScale.label.fontFamily,
                fontSize: typeScale.label.fontSize,
                marginLeft: spacing.sm,
                flex: 1,
              }}
            >
              Clipboard
            </Text>
            {clipboardContent ? (
              <TouchableOpacity
                onPress={handleClearClipboard}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={{ flexDirection: "row", alignItems: "center" }}
              >
                <Text
                  style={{
                    color: colors.danger,
                    fontFamily: typeScale.caption.fontFamily,
                    fontSize: typeScale.caption.fontSize,
                    marginRight: 4,
                  }}
                >
                  Clear
                </Text>
                <Feather name="x" size={14} color={colors.danger} />
              </TouchableOpacity>
            ) : null}
          </View>

          <Text
            style={{
              color: clipboardContent ? colors.textPrimary : colors.textSecondary,
              fontFamily: typeScale.data.fontFamily,
              fontSize: typeScale.data.fontSize,
              letterSpacing: typeScale.data.letterSpacing,
              marginTop: spacing.md,
            }}
            numberOfLines={3}
          >
            {clipboardContent || "Nothing copied yet"}
          </Text>
        </Card>

        {/* survey data fields */}
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typeScale.label.fontFamily,
            fontSize: typeScale.label.fontSize,
            marginBottom: spacing.sm,
            marginLeft: spacing.xs,
          }}
        >
          Tap to copy
        </Text>

        <Card style={{ marginBottom: spacing.xl, padding: 0 }}>
          <CopyableField
            label="Survey ID"
            value={draft.id}
            icon="hash"
            onCopy={() => copyToClipboard(draft.id)}
            showDivider
          />
          <CopyableField
            label="Contact"
            value={draft.contact?.phoneNumber ?? ""}
            icon="phone"
            onCopy={() => copyToClipboard(draft.contact?.phoneNumber ?? "")}
            showDivider
          />
          <CopyableField
            label="Location"
            value={locationString}
            icon="map-pin"
            onCopy={() => copyToClipboard(locationString)}
            showDivider={false}
          />
        </Card>

        {/* notes */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm }}>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: typeScale.label.fontFamily,
              fontSize: typeScale.label.fontSize,
              marginLeft: spacing.xs,
            }}
          >
            Notes
          </Text>
          {(draft.notes || "").length > 0 && (
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: typeScale.caption.fontFamily,
                fontSize: typeScale.caption.fontSize,
              }}
            >
              {(draft.notes || "").length} chars
            </Text>
          )}
        </View>

        <Card style={{ marginBottom: spacing.lg, padding: 0 }}>
          <TextInput
            value={draft.notes}
            onChangeText={(t) => updateDraft({ notes: t })}
            multiline
            numberOfLines={4}
            placeholder="Add notes to current survey..."
            placeholderTextColor={colors.textSecondary + "80"}
            style={[
              styles.notesInput,
              {
                color: colors.textPrimary,
                fontFamily: typeScale.body.fontFamily,
                fontSize: typeScale.body.fontSize,
                lineHeight: typeScale.body.lineHeight,
                padding: spacing.lg,
              },
            ]}
          />

          <View
            style={[
              styles.notesFooter,
              {
                borderTopColor: colors.border,
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.sm + 2,
              },
            ]}
          >
            <TouchableOpacity
              onPress={handlePasteNotes}
              activeOpacity={0.7}
              style={styles.pasteRow}
            >
              <Feather name="clipboard" size={14} color={colors.primary} />
              <Text
                style={{
                  color: colors.primary,
                  fontFamily: typeScale.label.fontFamily,
                  fontSize: typeScale.caption.fontSize,
                  marginLeft: spacing.xs + 2,
                }}
              >
                Paste from clipboard
              </Text>
            </TouchableOpacity>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── styles ────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1 },

  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  /* copyable field */
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  fieldContent: { flex: 1 },
  copiedToast: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },

  /* notes */
  notesInput: { minHeight: 110, textAlignVertical: "top" },
  notesFooter: { borderTopWidth: StyleSheet.hairlineWidth },
  pasteRow: { flexDirection: "row", alignItems: "center" },
});
