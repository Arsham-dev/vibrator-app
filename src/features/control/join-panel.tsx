import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useSettings } from '@/features/settings/settings-store';
import { CODE_LENGTH, isPairingCode, useLink } from '@/link';
import { space } from '@/theme';
import { CodeInput, GradientButton, Text } from '@/ui';

interface JoinPanelProps {
  initialCode?: string;
}

export function JoinPanel({ initialCode }: JoinPanelProps) {
  const { t } = useTranslation();
  const state = useLink((store) => store.state);
  const join = useLink((store) => store.join);
  const [code, setCode] = useState(() =>
    initialCode && isPairingCode(initialCode) ? initialCode : '',
  );
  const connecting = state.phase === 'connecting';
  const failure = state.phase === 'failed' ? state.failure : null;

  useEffect(() => {
    if (initialCode && isPairingCode(initialCode)) {
      void join(initialCode, { name: useSettings.getState().displayName });
    }
  }, [initialCode, join]);

  const connect = (value: string) => {
    if (isPairingCode(value)) void join(value, { name: useSettings.getState().displayName });
  };

  const updateCode = (value: string) => {
    setCode(value);
    connect(value);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.container}>
      <View style={styles.content}>
        <Animated.View entering={FadeInDown.duration(600)} style={styles.intro}>
          <Text variant="title">{t('control.join.title')}</Text>
          <Text tone="muted">{t('control.join.subtitle')}</Text>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(120).duration(600)} style={styles.form}>
          <CodeInput
            value={code}
            length={CODE_LENGTH}
            label={t('control.join.codeLabel')}
            onChange={updateCode}
            invalid={failure !== null}
            editable={!connecting}
            autoFocus={!initialCode}
          />
          <View style={styles.feedback}>
            {failure ? (
              <Text variant="caption" tone="danger" align="center">
                {t(`link.failures.${failure}`)}
              </Text>
            ) : null}
          </View>
        </Animated.View>
      </View>
      <GradientButton
        label={t('control.join.connect')}
        icon="link"
        onPress={() => connect(code)}
        loading={connecting}
        disabled={!isPairingCode(code)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: space.xl,
    paddingBottom: space.md,
  },
  content: {
    gap: space.xxl,
  },
  intro: {
    gap: space.xs,
  },
  form: {
    gap: space.md,
  },
  feedback: {
    minHeight: 36,
  },
});
