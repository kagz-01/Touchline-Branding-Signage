'use client';

import { Analytics } from '@vercel/analytics/react';
import { HciAnalyticsTracker } from '@/components/HciAnalyticsTracker';

export function PublicAnalytics() {
  return (
    <>
      <Analytics
        beforeSend={(event) => ({
          ...event,
          url: event.url.split(/[?#]/, 1)[0],
        })}
      />
      <HciAnalyticsTracker />
    </>
  );
}
