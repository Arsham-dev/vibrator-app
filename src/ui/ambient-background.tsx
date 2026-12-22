import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { gradients, palette } from '@/theme';

import { Glow } from './glow';

const DRIFT_MS = 16000;

export function AmbientBackground() {
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.set(
      withRepeat(withTiming(1, { duration: DRIFT_MS, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [drift]);

  const roseStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: -40 + drift.get() * 90 },
      { translateY: drift.get() * 70 },
      { scale: 1 + drift.get() * 0.15 },
    ],
  }));

  const violetStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: 40 - drift.get() * 80 }, { translateY: -drift.get() * 60 }],
  }));

  return (
    <View style={styles.root}>
      <LinearGradient colors={gradients.dusk} style={StyleSheet.absoluteFill} />
      <Animated.View style={[styles.blob, styles.rose, roseStyle]}>
        <Glow color={palette.rose} intensity={0.3} />
      </Animated.View>
      <Animated.View style={[styles.blob, styles.violet, violetStyle]}>
        <Glow color={palette.violet} intensity={0.32} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
  blob: {
    position: 'absolute',
    width: 560,
    height: 560,
  },
  rose: {
    top: -220,
    left: -200,
  },
  violet: {
    bottom: -240,
    right: -220,
  },
});
