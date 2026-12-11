/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import 'reflect-metadata';
import 'server-only';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDefined,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { RootConfig as NestAppRootConfig, validate } from '@/server/nest';

class CspConfig {
  @IsOptional()
  @IsString()
  sentryReportUri?: string;
}

class SentryServerConfig {
  @IsOptional()
  @IsString()
  dsn?: string;

  @IsOptional()
  @IsString()
  clientDsn?: string;

  @IsString()
  env!: string;

  @IsString()
  serverName!: string;

  @IsString()
  clientName!: string;

  @IsNumber()
  sampleRate!: number;

  @IsNumber()
  tracesSampleRate!: number;
}

class AuthJSConfig {
  @IsUrl({ require_tld: false })
  issuerUrl!: string;

  @IsUrl({ require_tld: false })
  wellKnownUrl!: string;

  @IsUrl({ require_tld: false })
  tokenUrl!: string;

  @IsUrl({ require_tld: false })
  userinfoUrl!: string;

  @IsString()
  clientId!: string;

  @IsString()
  clientSecret!: string;
}

export class AppConfig extends NestAppRootConfig {
  @Type(() => AuthJSConfig)
  @ValidateNested()
  @IsDefined()
  auth!: AuthJSConfig;

  @Type(() => CspConfig)
  @ValidateNested()
  @IsDefined()
  csp!: CspConfig;

  @Type(() => SentryServerConfig)
  @ValidateNested()
  @IsDefined()
  sentry!: SentryServerConfig;

  @IsString()
  authSecret!: string;

  @IsBoolean()
  authTrustHost!: boolean;

  @IsUrl({ require_tld: false })
  contentServerUrl!: string;

  @IsUrl({ require_tld: false })
  hostedUrl!: string;

  @IsUrl({ require_tld: false })
  supportUrl!: string;
}

export const config = validate(process.env, AppConfig);
