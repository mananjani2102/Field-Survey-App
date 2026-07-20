import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/theme/ThemeContext';
import { Button } from '@/components/Button';

export function SuccessModal({ visible, onDismiss, title = "Success!", message = "Your survey has been submitted successfully." }) {
  const { theme } = useTheme();
  const { colors, spacing, typeScale, radius } = theme;
  
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      opacityAnim.setValue(0);
      scaleAnim.setValue(0.8);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onDismiss}
    >
      <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.6)' }]}>
        <Animated.View
          style={[
            styles.container,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radius?.lg || 16,
              padding: spacing.xl,
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: colors.success + '20',
              },
            ]}
          >
            <MaterialIcons name="check-circle" size={64} color={colors.success} />
          </View>
          
          <Text
            style={[
              styles.title,
              {
                color: colors.textPrimary,
                fontFamily: typeScale.h2.fontFamily,
                fontSize: typeScale.h2.fontSize,
                marginTop: spacing.lg,
                marginBottom: spacing.xs,
              },
            ]}
          >
            {title}
          </Text>
          
          <Text
            style={[
              styles.message,
              {
                color: colors.textSecondary,
                fontFamily: typeScale.body.fontFamily,
                fontSize: typeScale.body.fontSize,
                lineHeight: typeScale.body.lineHeight,
                marginBottom: spacing.xl,
              },
            ]}
          >
            {message}
          </Text>

          <Button
            label="Continue"
            onPress={onDismiss}
            fullWidth
            style={styles.button}
          />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    borderWidth: 1,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
  button: {
    marginTop: 8,
  }
});
