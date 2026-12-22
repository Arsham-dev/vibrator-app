import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useLink, usePeerMessages } from '@/link';
import { IconButton, Screen, TopBar } from '@/ui';

import { ConsolePanel } from './console-panel';
import { useControl } from './control-store';
import { JoinPanel } from './join-panel';

function disconnect() {
  useControl.getState().stop();
  useLink.getState().leave();
}

export function ControlScreen() {
  const { t } = useTranslation();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const state = useLink((store) => store.state);
  const receive = useControl((store) => store.receive);
  const paired = state.phase === 'paired';

  usePeerMessages(receive);

  useEffect(() => disconnect, []);

  useEffect(() => {
    if (!paired) useControl.getState().reset();
  }, [paired]);

  return (
    <Screen>
      <TopBar
        title={t('control.title')}
        trailing={
          paired ? <IconButton icon="power" label={t('common.leave')} onPress={disconnect} /> : null
        }
      />
      {state.phase === 'paired' ? (
        <ConsolePanel partner={state.partner} />
      ) : (
        <JoinPanel initialCode={code} />
      )}
    </Screen>
  );
}
