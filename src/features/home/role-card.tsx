import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { colors, glows, gradients, radii, space, type GradientName } from '@/theme';
import { PressableScale, Text, type IconName } from '@/ui';

const SHEEN = ['rgba(255, 255, 255, 0.09)', 'rgba(255, 255, 255, 0)'] as const;
const START = { x: 0, y: 0 };
const END = { x: 1, y: 1 };

interface RoleCardProps {
  icon: IconName;
  gradient: GradientName;
  title: string;
  description: string;
  onPress(): void;
}

export function RoleCard({ icon, gradient, title, description, onPress }: RoleCardProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={description}
      style={styles.card}
    >
      <LinearGradient colors={SHEEN} start={START} end={END} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={gradients[gradient]} start={START} end={END} style={styles.badge}>
        <Ionicons name={icon} size={24} color={colors.text} />
      </LinearGradient>
      <View style={styles.copy}>
        <Text variant="title" style={styles.title}>
          {title}
        </Text>
        <Text variant="caption" tone="muted">
          {description}
        </Text>
      </View>
      <Ionicons name="arrow-forward" size={20} color={colors.textMuted} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: glows.soft,
  },
  copy: {
    flex: 1,
    gap: space.xxs,
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
  },
});
