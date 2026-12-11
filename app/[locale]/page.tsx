/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { headers } from 'next/headers';
import { auth } from '@/auth';
import { BaseButton, ButtonVariant } from '@/components/BaseButton';
import { getApp } from '@/server/nest';
import { signInAction, signOutAction } from '../actions/auth';
import { getGreetingAction } from '../actions/greeting';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const acceptLanguage = (await headers()).get('accept-language');
  const l10n = getApp().getL10n(acceptLanguage, locale);
  const session = await auth();
  const { message } = await getGreetingAction(
    session?.user?.name ?? session?.user?.email ?? 'stranger'
  );

  return (
    <section className="flex flex-col items-center gap-6 text-center max-w-lg mx-auto mt-6 p-16 bg-white shadow tablet:rounded-xl">
      <h1 className="text-xl font-bold">
        {l10n.getString('home-page-title', 'FxA Next.js starter')}
      </h1>
      <p data-testid="greeting">{message}</p>
      {session?.user ? (
        <form action={signOutAction.bind(null, locale)}>
          <p className="mb-4" data-testid="signed-in-email">
            {session.user.email}
          </p>
          <BaseButton variant={ButtonVariant.Secondary} type="submit">
            {l10n.getString('home-page-sign-out', 'Sign out')}
          </BaseButton>
        </form>
      ) : (
        <form action={signInAction.bind(null, locale)}>
          <BaseButton variant={ButtonVariant.Primary} type="submit">
            {l10n.getString('home-page-sign-in', 'Sign in')}
          </BaseButton>
        </form>
      )}
    </section>
  );
}
