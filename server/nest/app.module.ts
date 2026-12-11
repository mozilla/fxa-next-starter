/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { Logger, Module } from '@nestjs/common';
import { TypedConfigModule } from 'nest-typed-config';
import { LocalizerRscFactoryProvider } from '@/server/l10n';
import { logger, LOGGER_PROVIDER } from '@/server/log';
import { StatsDProvider } from '@/server/metrics';
import { validate } from '@/server/util/config.utils';
import { RootConfig } from './config';
import { NextJSActionsService } from './nextjs-actions.service';
import { UserinfoClient } from './userinfo.client';

@Module({
  imports: [
    TypedConfigModule.forRoot({
      schema: RootConfig,
      load: () => validate(process.env, RootConfig),
    }),
  ],
  providers: [
    Logger,
    LocalizerRscFactoryProvider,
    NextJSActionsService,
    StatsDProvider,
    UserinfoClient,
    { provide: LOGGER_PROVIDER, useValue: logger },
  ],
})
export class AppModule {}
