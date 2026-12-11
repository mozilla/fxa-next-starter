/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

'use server';

import { signIn, signOut } from '@/auth';

export async function signInAction(locale: string) {
  await signIn('fxa', { redirectTo: `/${locale}` });
}

export async function signOutAction(locale: string) {
  await signOut({ redirectTo: `/${locale}` });
}
