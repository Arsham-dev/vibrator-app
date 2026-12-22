import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, TextInput } from 'react-native';

import { languageCodes, languages, type LanguageCode } from '@/i18n';
import { linkClient, NAME_MAX_LENGTH } from '@/link';
import { colors, fonts, palette, radii, space } from '@/theme';
import { GlassCard, PressableScale, Screen, Section, Text, TopBar } from '@/ui';

import { useSettings } from './settings-store';

export function SettingsScreen() {
  const { t } = useTranslation();
  const displayName = useSettings((store) => store.displayName);
  const language = useSettings((store) => store.language);
  const setDisplayName = useSettings((store) => store.setDisplayName);
  const setLanguage = useSettings((store) => store.setLanguage);
  const version = Constants.expoConfig?.version ?? '';

  return (
    <Screen>
      <TopBar title={t('settings.title')} icon="close" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Section label={t('settings.profile')}>
          <GlassCard style={styles.field}>
            <Text variant="caption" tone="muted">
              {t('settings.displayName')}
            </Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder={t('settings.displayNamePlaceholder')}
              placeholderTextColor={colors.textFaint}
              maxLength={NAME_MAX_LENGTH}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              selectionColor={palette.rose}
              style={styles.input}
            />
          </GlassCard>
        </Section>

        <Section label={t('settings.language')}>
          <GlassCard style={styles.list}>
            {languageCodes.map((code) => (
              <LanguageOption
                key={code}
                code={code}
                selected={code === language}
                onSelect={setLanguage}
              />
            ))}
          </GlassCard>
        </Section>

        <Section label={t('settings.connection')}>
          <GlassCard style={styles.row}>
            <Ionicons
              name={linkClient.mode === 'live' ? 'radio-outline' : 'cloud-offline-outline'}
              size={20}
              color={palette.rose}
            />
            <Text>
              {t(
                linkClient.mode === 'live'
                  ? 'settings.connectionLive'
                  : 'settings.connectionMissing',
              )}
            </Text>
          </GlassCard>
        </Section>

        <Text variant="caption" tone="faint" align="center">
          {`${t('common.appName')} · ${t('settings.version', { version })}`}
        </Text>
      </ScrollView>
    </Screen>
  );
}

interface LanguageOptionProps {
  code: LanguageCode;
  selected: boolean;
  onSelect(code: LanguageCode): void;
}

function LanguageOption({ code, selected, onSelect }: LanguageOptionProps) {
  return (
    <PressableScale
      onPress={() => onSelect(code)}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      style={styles.option}
    >
      <Text>{languages[code].name}</Text>
      <Ionicons
        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
        size={22}
        color={selected ? palette.rose : colors.textFaint}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: space.xl,
    paddingTop: space.md,
    paddingBottom: space.xxxl,
  },
  field: {
    gap: space.xs,
  },
  input: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    color: colors.text,
    paddingVertical: space.xxs,
  },
  list: {
    paddingVertical: space.xs,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radii.lg,
  },
});
