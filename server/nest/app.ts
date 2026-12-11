/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import 'server-only';

import { NestFactory } from '@nestjs/core';
import { LocalizerRscFactory } from '@/server/l10n';
import { LOGGER_PROVIDER, winstonLogger, type Logger } from '@/server/log';
import { singleton } from '@/server/util/singleton';
import { AppModule } from './app.module';
import { NextJSActionsService } from './nextjs-actions.service';
import { TracingConfig } from './tracing.config';

class AppSingleton {
  private app!: Awaited<
    ReturnType<typeof NestFactory.createApplicationContext>
  >;

  async initialize() {
    if (!this.app) {
      this.app = await NestFactory.createApplicationContext(AppModule, {
        logger: winstonLogger('NestApplication'),
      });
    }
  }

  getL10n(acceptLanguage?: string | null, selectedLocale?: string) {
    const localizerRscFactory = this.app.get(LocalizerRscFactory);
    return localizerRscFactory.createLocalizerRsc(
      acceptLanguage,
      selectedLocale
    );
  }

  getFetchedMessages(acceptLanguage?: string | null, selectedLocale?: string) {
    const localizerRscFactory = this.app.get(LocalizerRscFactory);
    return localizerRscFactory.getFetchedMessages(
      acceptLanguage,
      selectedLocale
    );
  }

  /**
   * This method should be used in any server action wishing to call a server-side module.
   * Do not add individual services/managers/clients to this singleton, rather to NextJSActionsService.
   */
  getActionsService() {
    return this.app.get(NextJSActionsService);
  }

  getOtelConfig() {
    return this.app.get(TracingConfig);
  }

  getLogger() {
    return this.app.get<Logger>(LOGGER_PROVIDER);
  }
}

export async function reinitializeNestApp() {
  return (
    singleton('nestApp', new AppSingleton(), true) as AppSingleton
  ).initialize();
}

export const getApp = () =>
  singleton('nestApp', new AppSingleton()) as AppSingleton;
