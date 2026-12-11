/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';
import Image from 'next/image';
import Link from 'next/link';
import { Localized } from '@fluent/react';
import errorIcon from '@/public/images/error.svg';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  const SUPPORT_URL = 'https://support.mozilla.org';

  return (
    <section
      className="flex flex-col items-center text-center pb-8 mt-5 desktop:mt-2"
      aria-labelledby="page-information-heading"
    >
      <Image src={errorIcon} alt="" className="mt-16 mb-10" aria-hidden="true" />
      <Localized
        id="error-boundary-basic-error-message"
        elems={{
          contactSupportLink: (
            <Link href={SUPPORT_URL} className="underline hover:text-grey-400">
              contact support.
            </Link>
          ),
        }}
      >
        <h2
          id="page-information-heading"
          className="text-grey-400 max-w-sm text-sm leading-5 px-7 py-0 mb-4"
        >
          Something went wrong. Please try again or
          <Link href={SUPPORT_URL} className="underline hover:text-grey-400">
            contact support.
          </Link>
        </h2>
      </Localized>
      <button
        className="min-w-[300px] bg-blue-500 hover:bg-blue-700 font-semibold h-12 my-8 rounded-md text-white"
        onClick={reset}
      >
        <Localized id="error-boundary-retry-button">Try again</Localized>
      </button>
    </section>
  );
}
