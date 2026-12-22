import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';

import { patternIds, type PatternId } from '@/haptics/patterns';
import { colors, glows, palette, radii, space } from '@/theme';
import { PressableScale, Text } from '@/ui';

import { PatternSparkline } from './pattern-sparkline';

interface PatternPickerProps {
  value: PatternId;
  onChange(pattern: PatternId): void;
}

export const PatternPicker = memo(function PatternPicker({ value, onChange }: PatternPickerProps) {
  const { t } = useTranslation();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.row}
    >
      {patternIds.map((pattern) => {
        const selected = pattern === value;
        return (
          <PressableScale
            key={pattern}
            onPress={() => onChange(pattern)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={[styles.chip, selected && styles.selected]}
          >
            <PatternSparkline
              pattern={pattern}
              width={52}
              height={22}
              color={selected ? palette.rose : colors.textFaint}
            />
            <Text variant="caption" tone={selected ? 'default' : 'muted'}>
              {t(`patterns.${pattern}`)}
            </Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  scroller: {
    marginHorizontal: -space.xl,
    marginVertical: -space.sm,
    flexGrow: 0,
  },
  row: {
    gap: space.xs,
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
  },
  chip: {
    width: 88,
    alignItems: 'center',
    gap: space.xs,
    paddingVertical: space.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selected: {
    backgroundColor: colors.surfaceAccent,
    borderColor: colors.borderAccent,
    boxShadow: glows.halo,
  },
});
