/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { Inject, Injectable, Logger, type LoggerService } from '@nestjs/common';
import { CaptureTimingWithStatsD, StatsDService, type StatsD } from '@/server/metrics';
import { UserinfoClientConfig } from './userinfo.config';
import { MalformedUserinfoError, UserinfoRequestError } from './userinfo.error';

const DEFAULT_TIMEOUT_MS = 30000;

export interface Userinfo {
  uid: string;
  email?: string;
  displayName?: string;
  avatar?: string;
  metricsEnabled?: boolean;
}

@Injectable()
export class UserinfoClient {
  constructor(
    private config: UserinfoClientConfig,
    @Inject(StatsDService) public statsd: StatsD,
    @Inject(Logger) private log: LoggerService
  ) {}

  @CaptureTimingWithStatsD()
  async getUserinfo(userinfoUrl: string, accessToken: string): Promise<Userinfo> {
    try {
      const response = await fetch(userinfoUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(this.config.timeoutMs ?? DEFAULT_TIMEOUT_MS),
      });
      if (!response.ok) {
        throw new UserinfoRequestError(response.status);
      }
      const userinfo = await response.json();
      if (!userinfo?.uid) {
        throw new MalformedUserinfoError();
      }
      return userinfo;
    } catch (error) {
      this.statsd.increment('userinfo_client', { type: 'get_userinfo_error' });
      this.log.error(error);
      throw error;
    }
  }
}
