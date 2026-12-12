import React, { useEffect, useRef } from 'react';
import { Animated, Pressable } from 'react-native';

const effects = {
  popIn: { scale: 0.9, translateY: 14 },
  slideUp: { translateY: 26 },
  zoomIn: { scale: 0.76, translateY: 8 },
  wipeRight: { translateX: -32 },
};

export function PptMotion({
  children,
  effect = 'popIn',
  delay = 0,
  duration = 360,
  onPress,
  onPressIn,
  onPressOut,
  style,
  contentStyle,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  disabled = false,
}) {
  const progress = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const preset = effects[effect] || effects.popIn;

  useEffect(() => {
    progress.setValue(0);
    opacity.setValue(0);
    const animation = Animated.sequence([
      ...(delay > 0 ? [Animated.delay(delay)] : []),
      Animated.parallel([
        Animated.spring(progress, {
          toValue: 1,
          friction: 7,
          tension: 75,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        }),
      ]),
    ]);
    animation.start();
    return () => animation.stop();
  }, [delay, duration, effect, opacity, progress]);

  const transform = [];
  if (preset.scale !== undefined) {
    const entryScale = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [preset.scale, 1],
    });
    transform.push({ scale: Animated.multiply(entryScale, pressScale) });
  } else if (onPress) {
    transform.push({ scale: pressScale });
  }
  if (preset.translateY !== undefined) {
    transform.push({
      translateY: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [preset.translateY, 0],
      }),
    });
  }
  if (preset.translateX !== undefined) {
    transform.push({
      translateX: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [preset.translateX, 0],
      }),
    });
  }

  const content = (
    <Animated.View style={[style, { opacity, transform }]}>
      <Animated.View style={contentStyle}>{children}</Animated.View>
    </Animated.View>
  );

  if (!onPress) return content;

  const animatePress = (toValue) => {
    Animated.spring(pressScale, {
      toValue,
      friction: 6,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
      disabled={disabled}
      onPress={onPress}
      onPressIn={(event) => {
        animatePress(0.96);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animatePress(1);
        onPressOut?.(event);
      }}
    >
      {content}
    </Pressable>
  );
}

export function PptPressable({
  children,
  onPress,
  onPressIn,
  onPressOut,
  style,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  disabled = false,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animatePress = (toValue) => {
    Animated.spring(scale, {
      toValue,
      friction: 6,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
      disabled={disabled}
      onPress={onPress}
      onPressIn={(event) => {
        animatePress(0.96);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animatePress(1);
        onPressOut?.(event);
      }}
      style={style}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

export default PptMotion;
