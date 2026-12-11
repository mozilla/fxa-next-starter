/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { redirect } from 'next/navigation';
import { type NextRequest } from 'next/server';
import { parseAcceptLanguage } from '@/lib/l10n/l10n.utils';

export async function GET(request: NextRequest) {
  const [locale] = parseAcceptLanguage(request.headers.get('accept-language'));
  redirect(`/${locale}${request.nextUrl.search}`);
}
