import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type DerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { gradients, motion, palette } from '@/theme';
import { Glow } from '@/ui';

const RIPPLE_DELAYS = [0, 1000, 2000];
const RIPPLE_MS = 3000;
const CORE_RATIO = 0.46;
const GRADIENT_START = { x: 0.2, y: 0 };
const GRADIENT_END = { x: 0.8, y: 1 };

interface OrbProps {
  size: number;
  level: SharedValue<number>;
  children?: ReactNode;
}

export function Orb({ size, level, children }: OrbProps) {
  const breath = useSharedValue(0);
  const core = size * CORE_RATIO;
  const inset = (size - core) / 2;

  useEffect(() => {
    breath.set(
      withRepeat(
        withTiming(1, { duration: motion.breath.duration, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    );
  }, [breath]);

  const energy = useDerivedValue(() => Math.max(level.get(), 0.1 + 0.12 * breath.get()));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + 0.7 * energy.get(),
    transform: [{ scale: 0.8 + 0.45 * energy.get() }],
  }));

  const coreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.84 + 0.24 * energy.get() }],
  }));

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {RIPPLE_DELAYS.map((delay) => (
        <Ripple key={delay} delay={delay} energy={energy} />
      ))}
      <Animated.View style={[StyleSheet.absoluteFill, haloStyle]}>
        <Glow color={palette.rose} intensity={0.6} />
      </Animated.View>
      <Animated.View
        style={[
          styles.core,
          { width: core, height: core, borderRadius: core / 2, top: inset, left: inset },
          coreStyle,
        ]}
      >
        <LinearGradient
          colors={gradients.orb}
          start={GRADIENT_START}
          end={GRADIENT_END}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.sheen}>
          <Glow color={palette.white} intensity={0.5} />
        </View>
        <View style={styles.center}>{children}</View>
      </Animated.View>
    </View>
  );
}

interface RippleProps {
  delay: number;
  energy: DerivedValue<number>;
}

function Ripple({ delay, energy }: RippleProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(
      withDelay(
        delay,
        withRepeat(
          withTiming(1, { duration: RIPPLE_MS, easing: Easing.out(Easing.quad) }),
          -1,
          false,
        ),
      ),
    );
  }, [delay, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: (1 - progress.get()) * (0.2 + 0.8 * energy.get()),
    transform: [{ scale: 0.5 + progress.get() * 0.5 }],
  }));

  return <Animated.View style={[styles.ripple, style]} />;
}

const styles = StyleSheet.create({
  core: {
    position: 'absolute',
    overflow: 'hidden',
    boxShadow: '0 0 60px rgba(255, 61, 139, 0.6)',
  },
  sheen: {
    position: 'absolute',
    top: '-30%',
    left: '-20%',
    width: '90%',
    height: '90%',
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    ...StyleSheet.absoluteFill,
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: palette.rose,
  },
});
