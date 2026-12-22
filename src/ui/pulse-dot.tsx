import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const SIZE = 8;
const PULSE_MS = 1600;

export function PulseDot({ color }: { color: string }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(
      withRepeat(withTiming(1, { duration: PULSE_MS, easing: Easing.out(Easing.quad) }), -1, false),
    );
  }, [progress]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.7 * (1 - progress.get()),
    transform: [{ scale: 1 + progress.get() * 1.8 }],
  }));

  return (
    <View style={styles.frame}>
      <Animated.View style={[styles.dot, { backgroundColor: color }, ringStyle]} />
      <View style={[styles.dot, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: SIZE,
    height: SIZE,
  },
  dot: {
    ...StyleSheet.absoluteFill,
    borderRadius: SIZE / 2,
  },
});
