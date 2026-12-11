/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { BaseError } from '@/server/error';

export class UserinfoError extends BaseError {
  constructor(message: string, info: Record<string, any>, cause?: Error) {
    super(message, { info, cause });
    this.name = 'UserinfoError';
  }
}

export class UserinfoRequestError extends UserinfoError {
  constructor(status: number) {
    super('Userinfo request failed', { status });
    this.name = 'UserinfoRequestError';
  }
}

export class MalformedUserinfoError extends UserinfoError {
  constructor() {
    super('Userinfo response is missing uid', {});
    this.name = 'MalformedUserinfoError';
  }
}
