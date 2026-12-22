import { Text as NativeText, StyleSheet, type TextProps as NativeTextProps } from 'react-native';

import { colors, typography, type TypographyVariant } from '@/theme';

const tones = StyleSheet.create({
  default: { color: colors.text },
  muted: { color: colors.textMuted },
  faint: { color: colors.textFaint },
  accent: { color: colors.accent },
  success: { color: colors.success },
  danger: { color: colors.danger },
});

const alignments = StyleSheet.create({
  start: { textAlign: 'auto' },
  center: { textAlign: 'center' },
});

export type TextTone = keyof typeof tones;

export interface TextProps extends NativeTextProps {
  variant?: TypographyVariant;
  tone?: TextTone;
  align?: keyof typeof alignments;
}

export function Text({
  variant = 'body',
  tone = 'default',
  align = 'start',
  style,
  ...props
}: TextProps) {
  return (
    <NativeText {...props} style={[typography[variant], tones[tone], alignments[align], style]} />
  );
}
