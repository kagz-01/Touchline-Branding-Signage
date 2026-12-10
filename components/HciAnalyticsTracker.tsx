'use client';

import { useEffect } from 'react';
import { trackHciEvent } from '@/lib/hci-analytics';

export function HciAnalyticsTracker() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.hostname !== 'wa.me') return;

      trackHciEvent({ name: 'whatsapp_handoff_click' });
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  return null;
}
