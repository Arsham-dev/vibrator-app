import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet } from 'react-native';

import { colors } from '@/theme';

import type { IconName } from './icon';
import { PressableScale } from './pressable-scale';

interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress(): void;
}

export function IconButton({ icon, label, onPress }: IconButtonProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      scale={0.92}
      style={styles.button}
    >
      <Ionicons name={icon} size={20} color={colors.text} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
});
