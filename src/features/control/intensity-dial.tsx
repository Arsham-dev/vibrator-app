import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View, type AccessibilityActionEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { colors, glows, motion, palette } from '@/theme';
import { Glow, Text, useSvgId } from '@/ui';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const START_ANGLE = 135;
const SWEEP = 270;
const GAP_MIDDLE = SWEEP + (360 - SWEEP) / 2;
const STROKE = 14;
const KNOB = 30;
const TOUCH_BAND = 44;
const TICK_COUNT = 10;
const TICK_LENGTH = 6;
const HAPTIC_STEP = 5;
const ACCESSIBILITY_STEP = 5;
const ACCESSIBILITY_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }];

interface IntensityDialProps {
  value: number;
  size: number;
  level: SharedValue<number>;
  label: string;
  onChange(value: number): void;
}

export function IntensityDial({ value, size, level, label, onChange }: IntensityDialProps) {
  const center = size / 2;
  const radius = center - KNOB / 2 - 4;
  const arcLength = (2 * Math.PI * radius * SWEEP) / 360;
  const arcPath = useMemo(() => describeArc(center, radius), [center, radius]);
  const ticks = useMemo(() => tickMarks(center, radius - STROKE - 6), [center, radius]);
  const gradientId = useSvgId('arc');

  const progress = useSharedValue(value / 100);
  const reported = useSharedValue(value);
  const tracking = useSharedValue(false);
  const hapticBucket = useRef(Math.floor(value / HAPTIC_STEP));

  useEffect(() => {
    if (tracking.get()) return;
    reported.set(value);
    progress.set(withTiming(value / 100, motion.settle));
  }, [value, progress, reported, tracking]);

  const commit = useCallback(
    (next: number) => {
      const bucket = Math.floor(next / HAPTIC_STEP);
      if (bucket !== hapticBucket.current) {
        hapticBucket.current = bucket;
        void Haptics.selectionAsync();
      }
      onChange(next);
    },
    [onChange],
  );

  const follow = (dx: number, dy: number, jump: boolean) => {
    'worklet';
    const next = progressAt(dx, dy, progress.get(), jump);
    progress.set(next);
    const rounded = Math.round(next * 100);
    if (rounded === reported.get()) return;
    reported.set(rounded);
    scheduleOnRN(commit, rounded);
  };

  const gesture = usePanGesture({
    minDistance: 0,
    onBegin: (event) => {
      const distance = Math.hypot(event.x - center, event.y - center);
      tracking.set(Math.abs(distance - radius) <= TOUCH_BAND);
      if (tracking.get()) follow(event.x - center, event.y - center, true);
    },
    onUpdate: (event) => {
      if (tracking.get()) follow(event.x - center, event.y - center, false);
    },
    onFinalize: () => {
      tracking.set(false);
    },
  });

  const glowArcProps = useAnimatedProps(() => ({
    strokeDashoffset: arcLength * (1 - progress.get()),
  }));

  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: arcLength * (1 - progress.get()),
  }));

  const knobStyle = useAnimatedStyle(() => {
    const angle = ((START_ANGLE + SWEEP * progress.get()) * Math.PI) / 180;
    return {
      transform: [
        { translateX: center + radius * Math.cos(angle) - KNOB / 2 },
        { translateY: center + radius * Math.sin(angle) - KNOB / 2 },
      ],
    };
  });

  const coreStyle = useAnimatedStyle(() => {
    const energy = Math.max(level.get(), progress.get() * 0.4);
    return {
      opacity: 0.25 + 0.75 * energy,
      transform: [{ scale: 0.7 + 0.35 * energy }],
    };
  });

  const adjust = (event: AccessibilityActionEvent) => {
    const step =
      event.nativeEvent.actionName === 'increment' ? ACCESSIBILITY_STEP : -ACCESSIBILITY_STEP;
    onChange(Math.min(100, Math.max(0, value + step)));
  };

  return (
    <GestureDetector gesture={gesture}>
      <View
        style={{ width: size, height: size }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: value, text: `${value}%` }}
        accessibilityActions={ACCESSIBILITY_ACTIONS}
        onAccessibilityAction={adjust}
      >
        <Animated.View style={[styles.core, coreStyle]}>
          <Glow color={palette.rose} intensity={0.75} />
        </Animated.View>
        <Svg width={size} height={size}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={palette.rose} />
              <Stop offset="1" stopColor={palette.violet} />
            </LinearGradient>
          </Defs>
          {ticks.map(({ index, ...line }) => (
            <Line
              key={index}
              {...line}
              stroke={colors.textFaint}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          ))}
          <Path
            d={arcPath}
            stroke={colors.track}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
          />
          <AnimatedPath
            d={arcPath}
            stroke={`url(#${gradientId})`}
            strokeOpacity={0.22}
            strokeWidth={STROKE + 14}
            strokeLinecap="round"
            strokeDasharray={[arcLength, arcLength]}
            fill="none"
            animatedProps={glowArcProps}
          />
          <AnimatedPath
            d={arcPath}
            stroke={`url(#${gradientId})`}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={[arcLength, arcLength]}
            fill="none"
            animatedProps={arcProps}
          />
        </Svg>
        <Animated.View style={[styles.knob, knobStyle]}>
          <View style={styles.knobCore} />
        </Animated.View>
        <View style={styles.readout}>
          <View style={styles.valueRow}>
            <Text variant="numeral">{value}</Text>
            <Text variant="heading" tone="muted" style={styles.unit}>
              %
            </Text>
          </View>
          <Text variant="label" tone="faint">
            {label}
          </Text>
        </View>
      </View>
    </GestureDetector>
  );
}

function progressAt(dx: number, dy: number, previous: number, jump: boolean): number {
  'worklet';
  const degrees = (Math.atan2(dy, dx) * 180) / Math.PI;
  const relative = (degrees - START_ANGLE + 720) % 360;
  const next = relative <= SWEEP ? relative / SWEEP : relative < GAP_MIDDLE ? 1 : 0;
  if (jump) return next;
  if (previous > 0.75 && next < 0.25) return 1;
  if (previous < 0.25 && next > 0.75) return 0;
  return next;
}

function pointOnCircle(center: number, radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180;
  return { x: center + radius * Math.cos(radians), y: center + radius * Math.sin(radians) };
}

function describeArc(center: number, radius: number): string {
  const start = pointOnCircle(center, radius, START_ANGLE);
  const end = pointOnCircle(center, radius, START_ANGLE + SWEEP);
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 1 1 ${end.x} ${end.y}`;
}

function tickMarks(center: number, radius: number) {
  return Array.from({ length: TICK_COUNT + 1 }, (_, index) => {
    const angle = START_ANGLE + (SWEEP * index) / TICK_COUNT;
    const outer = pointOnCircle(center, radius, angle);
    const inner = pointOnCircle(center, radius - TICK_LENGTH, angle);
    return { index, x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y };
  });
}

const styles = StyleSheet.create({
  core: {
    position: 'absolute',
    top: '15%',
    left: '15%',
    width: '70%',
    height: '70%',
  },
  knob: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.white,
    boxShadow: glows.soft,
  },
  knobCore: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: palette.rose,
  },
  readout: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  unit: {
    marginTop: 14,
    marginStart: 2,
  },
});
