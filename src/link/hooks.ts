import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { linkClient } from './client';
import type { PeerMessage, Profile } from './protocol';

export function usePeerMessages(handler: (message: PeerMessage) => void): void {
  useEffect(
    () =>
      linkClient.subscribe((event) => {
        if (event.type === 'message') handler(event.message);
      }),
    [handler],
  );
}

export function usePartnerName(partner: Profile): string {
  const { t } = useTranslation();
  return partner.name.trim() || t('common.partner');
}
