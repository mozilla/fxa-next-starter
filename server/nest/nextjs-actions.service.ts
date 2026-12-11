/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { Inject, Injectable, Logger, type LoggerService } from '@nestjs/common';
import { SanitizeExceptions } from '@/server/error';
import { CaptureTimingWithStatsD, StatsDService, type StatsD } from '@/server/metrics';
import { NextIOValidator } from './NextIOValidator';
import { UserinfoClient } from './userinfo.client';
import { GetGreetingArgs } from './validators/GetGreetingArgs';
import { GetGreetingResult } from './validators/GetGreetingResult';
import { GetUserinfoArgs } from './validators/GetUserinfoArgs';
import { GetUserinfoResult } from './validators/GetUserinfoResult';
import { ServerLogActionArgs } from './validators/ServerLogActionArgs';

/** Server actions reach Nest only through this service; every method takes one validated args object. */
@Injectable()
export class NextJSActionsService {
  constructor(
    private userinfoClient: UserinfoClient,
    @Inject(StatsDService) public statsd: StatsD,
    @Inject(Logger) public log: LoggerService
  ) {}

  @SanitizeExceptions()
  @CaptureTimingWithStatsD()
  @NextIOValidator(GetUserinfoArgs, GetUserinfoResult)
  async getUserinfo(args: { accessToken: string; userinfoUrl: string }) {
    return await this.userinfoClient.getUserinfo(
      args.userinfoUrl,
      args.accessToken
    );
  }

  @SanitizeExceptions()
  @CaptureTimingWithStatsD()
  @NextIOValidator(GetGreetingArgs, GetGreetingResult)
  async getGreeting(args: { name: string }) {
    return { message: `Hello, ${args.name}` };
  }

  @SanitizeExceptions()
  @CaptureTimingWithStatsD()
  @NextIOValidator(ServerLogActionArgs, undefined)
  async serverLog(args: { message: string; data?: any }) {
    this.log.log(args.message, args.data);
  }
}
