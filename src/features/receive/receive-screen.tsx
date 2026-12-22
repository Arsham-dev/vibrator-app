import { useKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState } from 'react-native';

import { useLink, usePeerMessages } from '@/link';
import { Screen, TopBar } from '@/ui';

import { HostingPanel } from './hosting-panel';
import { PlaybackPanel } from './playback-panel';
import { usePlayback } from './playback-store';
import { closeRoom, openRoom } from './room';

export function ReceiveScreen() {
  const { t } = useTranslation();
  const state = useLink((store) => store.state);
  const receive = usePlayback((store) => store.receive);
  const paired = state.phase === 'paired';

  useKeepAwake();
  usePeerMessages(receive);

  useEffect(() => {
    openRoom();
    return closeRoom;
  }, []);

  useEffect(() => {
    if (!paired) usePlayback.getState().reset();
  }, [paired]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'background') usePlayback.getState().interrupt();
    });
    return () => subscription.remove();
  }, []);

  return (
    <Screen>
      <TopBar title={t('receive.title')} />
      {state.phase === 'paired' ? <PlaybackPanel partner={state.partner} /> : <HostingPanel />}
    </Screen>
  );
}
