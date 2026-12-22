import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, glows, palette, radii, space } from '@/theme';

import { Text } from './text';

interface CodeInputProps {
  value: string;
  length: number;
  label: string;
  onChange(value: string): void;
  invalid?: boolean;
  editable?: boolean;
  autoFocus?: boolean;
}

export function CodeInput({
  value,
  length,
  label,
  onChange,
  invalid = false,
  editable = true,
  autoFocus = false,
}: CodeInputProps) {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <View style={styles.row}>
      {Array.from({ length }, (_, index) => (
        <CodeCell
          key={index}
          digit={value[index]}
          active={focused && editable && index === activeIndex}
          invalid={invalid}
        />
      ))}
      <TextInput
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus={autoFocus}
        editable={editable}
        keyboardType="number-pad"
        maxLength={length}
        caretHidden
        autoComplete="off"
        autoCorrect={false}
        importantForAutofill="no"
        accessibilityLabel={label}
        style={styles.input}
      />
    </View>
  );
}

interface CodeCellProps {
  digit: string | undefined;
  active: boolean;
  invalid: boolean;
}

function CodeCell({ digit, active, invalid }: CodeCellProps) {
  return (
    <View
      style={[
        styles.cell,
        digit !== undefined && styles.filled,
        active && styles.active,
        invalid && styles.invalid,
      ]}
    >
      {digit !== undefined ? <Text variant="code">{digit}</Text> : null}
      {active && digit === undefined ? <Caret /> : null}
    </View>
  );
}

function Caret() {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.set(
      withRepeat(
        withSequence(withTiming(0, { duration: 450 }), withTiming(1, { duration: 450 })),
        -1,
      ),
    );
  }, [opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return <Animated.View style={[styles.caret, style]} />;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space.xs,
  },
  cell: {
    flex: 1,
    aspectRatio: 0.78,
    maxHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filled: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderStrong,
  },
  active: {
    borderColor: colors.borderAccent,
    boxShadow: glows.soft,
  },
  invalid: {
    borderColor: colors.danger,
  },
  caret: {
    width: 2,
    height: 28,
    borderRadius: 1,
    backgroundColor: palette.rose,
  },
  input: {
    ...StyleSheet.absoluteFill,
    opacity: 0,
  },
});
