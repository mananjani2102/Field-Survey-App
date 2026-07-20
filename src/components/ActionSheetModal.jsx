import React, { useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Animated,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";

export function ActionSheetModal({
  visible,
  onClose,
  title,
  subtitle,
  options = [],
}) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale, radii } = theme;

  const translateY = useRef(new Animated.Value(300)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          friction: 8,
          tension: 65,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 300,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, opacity, translateY]);

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        {/* Backdrop touch to close */}
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View
            style={[
              styles.backdrop,
              {
                backgroundColor: "rgba(0, 0, 0, 0.65)",
                opacity,
              },
            ]}
          />
        </TouchableWithoutFeedback>

        {/* Action Sheet Content */}
        <Animated.View
          style={[
            styles.sheetContainer,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              transform: [{ translateY }],
            },
          ]}
        >
          {/* Top handle bar */}
          <View style={styles.handleBarWrapper}>
            <View
              style={[
                styles.handleBar,
                { backgroundColor: colors.border },
              ]}
            />
          </View>

          {/* Header */}
          {(title || subtitle) && (
            <View
              style={[
                styles.header,
                {
                  paddingHorizontal: spacing.lg,
                  paddingBottom: spacing.md,
                },
              ]}
            >
              {title && (
                <Text
                  style={{
                    color: colors.textPrimary,
                    fontFamily: typeScale.h2.fontFamily,
                    fontSize: 18,
                    fontWeight: "600",
                  }}
                >
                  {title}
                </Text>
              )}
              {subtitle && (
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontFamily: typeScale.body.fontFamily,
                    fontSize: 13,
                    marginTop: 3,
                  }}
                >
                  {subtitle}
                </Text>
              )}
            </View>
          )}

          {/* Option List */}
          <View style={{ paddingHorizontal: spacing.lg }}>
            {options.map((option, index) => {
              const isDestructive = option.destructive;
              const iconColor = isDestructive
                ? colors.danger
                : option.iconColor || colors.primary;
              const badgeBg = isDestructive
                ? colors.danger + "18"
                : option.badgeBg || colors.primary + "18";

              return (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.7}
                  onPress={() => {
                    onClose();
                    setTimeout(() => {
                      option.onPress?.();
                    }, 120);
                  }}
                  style={[
                    styles.optionRow,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: radii.md,
                      padding: spacing.md,
                      marginBottom: spacing.sm,
                    },
                  ]}
                >
                  {option.icon && (
                    <View
                      style={[
                        styles.iconBadge,
                        {
                          backgroundColor: badgeBg,
                        },
                      ]}
                    >
                      <Feather
                        name={option.icon}
                        size={20}
                        color={iconColor}
                      />
                    </View>
                  )}

                  <View style={styles.optionTextContainer}>
                    <Text
                      style={{
                        color: isDestructive ? colors.danger : colors.textPrimary,
                        fontFamily: typeScale.body.fontFamily,
                        fontSize: 15,
                        fontWeight: "600",
                      }}
                    >
                      {option.label}
                    </Text>
                    {option.subtitle && (
                      <Text
                        style={{
                          color: colors.textSecondary,
                          fontFamily: typeScale.caption.fontFamily,
                          fontSize: 12,
                          marginTop: 2,
                        }}
                      >
                        {option.subtitle}
                      </Text>
                    )}
                  </View>

                  <Feather
                    name="chevron-right"
                    size={18}
                    color={colors.textSecondary + "70"}
                  />
                </TouchableOpacity>
              );
            })}

            {/* Cancel Button */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onClose}
              style={[
                styles.cancelButton,
                {
                  borderColor: colors.border,
                  borderRadius: radii.md,
                  marginTop: spacing.xs,
                  marginBottom: spacing.lg,
                  paddingVertical: spacing.md,
                },
              ]}
            >
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: typeScale.label.fontFamily,
                  fontSize: 14,
                  fontWeight: "600",
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetContainer: {
    borderTopWidth: 1,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  handleBarWrapper: {
    alignItems: "center",
    paddingVertical: 10,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  header: {},
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  optionTextContainer: {
    flex: 1,
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
