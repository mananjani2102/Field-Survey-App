import React, { useEffect, useRef } from "react";
import { View, Animated, Easing, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeContext";

const DOT_RATIO = 0.25;
const RING_WIDTH_RATIO = 0.12;
const SPIN_DURATION = 1200;

export function BenchmarkDisc({
  color,
  size = 24,
  filled = false,
  spinning = false,
}) {
  const { theme } = useTheme();
  const resolvedColor = color ?? theme.colors.primary;
  const spinAnim = useRef(new Animated.Value(0));

  useEffect(() => {
    if (!spinning) {
      spinAnim.current.setValue(0);
      return;
    }

    const animation = Animated.loop(
      Animated.timing(spinAnim.current, {
        toValue: 1,
        duration: SPIN_DURATION,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    animation.start();

    return () => animation.stop();
  }, [spinning, spinAnim]);

  const ringWidth = Math.max(2, size * RING_WIDTH_RATIO);
  const dotSize = filled ? size * 0.5 : size * DOT_RATIO;

  const rotate = spinAnim.current.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const ringStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth: ringWidth,
    borderColor: resolvedColor,

    ...(spinning && {
      borderTopColor: "transparent",
    }),
  };

  const dotStyle = {
    width: dotSize,
    height: dotSize,
    borderRadius: dotSize / 2,
    backgroundColor: resolvedColor,
  };

  const Container = spinning ? Animated.View : View;
  const containerProps = spinning
    ? { style: [styles.container, ringStyle, { transform: [{ rotate }] }] }
    : { style: [styles.container, ringStyle] };

  return (
    <Container {...containerProps}>
      {}
      {!spinning && <View style={dotStyle} />}
    </Container>
  );
}

export function BenchmarkSpinner({ color, size = 32 }) {
  const { theme } = useTheme();
  const resolvedColor = color ?? theme.colors.primary;
  const spinAnim = useRef(new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(spinAnim.current, {
        toValue: 1,
        duration: SPIN_DURATION,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [spinAnim]);

  const ringWidth = Math.max(2, size * RING_WIDTH_RATIO);
  const dotSize = size * DOT_RATIO;

  const rotate = spinAnim.current.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={styles.spinnerWrapper}>
      <Animated.View
        style={[
          styles.container,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: ringWidth,
            borderColor: resolvedColor,
            borderTopColor: "transparent",
            transform: [{ rotate }],
          },
        ]}
      />

      {}
      <View
        style={[
          styles.staticDot,
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: resolvedColor,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  spinnerWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  staticDot: {
    position: "absolute",
  },
});
