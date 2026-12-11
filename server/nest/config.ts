/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { Type } from 'class-transformer';
import { IsDefined, ValidateNested } from 'class-validator';
import { StatsDConfig } from '@/server/metrics';
import { TracingConfig } from './tracing.config';
import { UserinfoClientConfig } from './userinfo.config';

export class RootConfig {
  @Type(() => TracingConfig)
  @ValidateNested()
  @IsDefined()
  public readonly tracingConfig!: Partial<TracingConfig>;

  @Type(() => StatsDConfig)
  @ValidateNested()
  @IsDefined()
  public readonly statsDConfig!: Partial<StatsDConfig>;

  @Type(() => UserinfoClientConfig)
  @ValidateNested()
  @IsDefined()
  public readonly userinfoClientConfig!: Partial<UserinfoClientConfig>;
}
