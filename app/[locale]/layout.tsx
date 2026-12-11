/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { headers } from 'next/headers';
import { Providers } from '@/lib/providers/Providers';
import { config } from '@/config';
import { getApp } from '@/server/nest';

export default async function RootProviderLayout({
  params,
  children,
}: {
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}) {
  const { locale } = await params;
  const acceptLanguage = (await headers()).get('accept-language');
  const fetchedMessages = getApp().getFetchedMessages(acceptLanguage, locale);

  return (
    <Providers
      config={{
        sentry: {
          clientDsn: config.sentry.clientDsn,
          env: config.sentry.env,
          clientName: config.sentry.clientName,
          sampleRate: config.sentry.sampleRate,
          tracesSampleRate: config.sentry.tracesSampleRate,
        },
      }}
      fetchedMessages={fetchedMessages}
    >
      {children}
    </Providers>
  );
}
