/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

'use server';

import { getApp } from '@/server/nest';

export const getGreetingAction = async (name: string) => {
  return getApp().getActionsService().getGreeting({ name });
};
