import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, glows, gradients, radii, space } from '@/theme';

import type { IconName } from './icon';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

export type GradientButtonTone = 'flame' | 'danger';

interface GradientButtonProps {
  label: string;
  onPress(): void;
  icon?: IconName;
  tone?: GradientButtonTone;
  loading?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

const START = { x: 0, y: 0 };
const END = { x: 1, y: 1 };

export function GradientButton({
  label,
  onPress,
  icon,
  tone = 'flame',
  loading = false,
  disabled = false,
  children,
}: GradientButtonProps) {
  const inactive = disabled || loading;

  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={[styles.button, inactive ? styles.inactive : toneStyles[tone]]}
    >
      <LinearGradient colors={gradients[tone]} start={START} end={END} style={styles.fill}>
        {children}
        {loading ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <View style={styles.content}>
            {icon ? <Ionicons name={icon} size={20} color={colors.text} /> : null}
            <Text variant="button">{label}</Text>
          </View>
        )}
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radii.pill,
  },
  fill: {
    height: 60,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  inactive: {
    opacity: 0.45,
  },
});

const toneStyles = StyleSheet.create({
  flame: { boxShadow: glows.rose },
  danger: { boxShadow: glows.ruby },
});
