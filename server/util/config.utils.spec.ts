/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import 'reflect-metadata';
import { Type } from 'class-transformer';
import { IsDefined, IsNumber, IsString, IsUrl, ValidateNested } from 'class-validator';
import { validate } from './config.utils';

class NestedConfig {
  @IsUrl({ require_tld: false })
  issuerUrl!: string;

  @IsNumber()
  timeoutMs!: number;
}

class TestConfig {
  @IsString()
  authSecret!: string;

  @Type(() => NestedConfig)
  @ValidateNested()
  @IsDefined()
  auth!: NestedConfig;
}

describe('validate', () => {
  const valid = {
    AUTH_SECRET: 'secret',
    AUTH__ISSUER_URL: 'http://localhost:3030',
    AUTH__TIMEOUT_MS: '500',
  };

  it('maps __-separated env vars onto nested camelCase config', () => {
    const config = validate(valid, TestConfig);

    expect(config).toBeInstanceOf(TestConfig);
    expect(config.authSecret).toBe('secret');
    expect(config.auth).toEqual({ issuerUrl: 'http://localhost:3030', timeoutMs: 500 });
  });

  it('throws when a nested value fails validation', () => {
    expect(() =>
      validate({ ...valid, AUTH__ISSUER_URL: 'http://%%bad url%%' }, TestConfig)
    ).toThrow(/issuerUrl/);
  });

  it('throws when a required section is missing', () => {
    expect(() => validate({ AUTH_SECRET: 'secret' }, TestConfig)).toThrow(/auth/);
  });
});
