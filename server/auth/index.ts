/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

export { setupAuth, getAuthInstance } from './auth';
export type { UiAuthOptions } from './auth';
export { authConfig } from './auth.config';
export { AuthError, UnauthenticatedError } from './auth.error';
export { getSafeRedirectUrl } from './getSafeRedirectUrl';
export { getSessionUid, requireSessionUid } from './session';
export { SessionFactory } from './session.factory';
