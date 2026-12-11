/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { headers } from 'next/headers';
import { PageNotFound } from '@/components/PageNotFound';
import { getApp } from '@/server/nest';

export default async function NotFoundPage() {
  const acceptLanguage = (await headers()).get('accept-language');
  const l10n = getApp().getL10n(acceptLanguage);

  return (
    <PageNotFound
      header={l10n.getString('page-not-found-title', 'Page not found')}
      description={l10n.getString(
        'page-not-found-description',
        'The page you requested was not found. We’ve been notified and will fix any links that may be broken.'
      )}
      button={l10n.getString('page-not-found-back-button', 'Go back')}
    />
  );
}
