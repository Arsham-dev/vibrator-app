import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, radii, space } from '@/theme';
import { PressableScale, Text } from '@/ui';

import { durationLabel, durationOptions } from './durations';

interface DurationPickerProps {
  value: number;
  disabled: boolean;
  onChange(durationMs: number): void;
}

export const DurationPicker = memo(function DurationPicker({
  value,
  disabled,
  onChange,
}: DurationPickerProps) {
  const { t } = useTranslation();

  return (
    <View style={[styles.track, disabled && styles.disabled]}>
      {durationOptions.map((option) => {
        const selected = option === value;
        return (
          <PressableScale
            key={option}
            disabled={disabled}
            onPress={() => onChange(option)}
            accessibilityRole="button"
            accessibilityState={{ selected, disabled }}
            style={[styles.option, selected && styles.selected]}
          >
            <Text variant="caption" tone={selected ? 'default' : 'muted'}>
              {durationLabel(option, t)}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: space.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
  option: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  selected: {
    backgroundColor: colors.surfaceAccent,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  disabled: {
    opacity: 0.4,
  },
});
