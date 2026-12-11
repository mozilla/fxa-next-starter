/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { initSentryForNextjsServer } from '@/lib/sentry';
import { GENERIC_ERROR_MESSAGE } from '@/lib/constants';
import { config } from './config';

initSentryForNextjsServer(
  {
    release: process.env.version,
    sentry: {
      ...config.sentry,
      ignoreErrors: [new RegExp(`^${GENERIC_ERROR_MESSAGE}$`)],
    },
  },
  console
);
