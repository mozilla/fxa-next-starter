/**
 * @jest-environment node
 */

/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { IsString, Length } from 'class-validator';
import { NextIOValidator } from './NextIOValidator';

class GreetArgs {
  @IsString()
  @Length(1, 64)
  name!: string;
}

class GreetResult {
  @IsString()
  message!: string;
}

class TestService {
  result: unknown;

  @NextIOValidator(GreetArgs, GreetResult)
  async greet(_args: { name: string }) {
    return this.result as { message: string };
  }

  @NextIOValidator(undefined, undefined)
  async noArgs(_args?: unknown) {
    return this.result as void;
  }
}

describe('NextIOValidator', () => {
  let service: TestService;

  beforeEach(() => {
    service = new TestService();
  });

  it('passes valid input and output through', async () => {
    service.result = { message: 'hi' };
    await expect(service.greet({ name: 'a' })).resolves.toEqual({ message: 'hi' });
  });

  it('rejects invalid input', async () => {
    service.result = { message: 'hi' };
    await expect(service.greet({ name: '' })).rejects.toEqual([
      expect.objectContaining({ property: 'name' }),
    ]);
  });

  it('rejects invalid output', async () => {
    service.result = { message: 1 };
    await expect(service.greet({ name: 'a' })).rejects.toEqual([
      expect.objectContaining({ property: 'message' }),
    ]);
  });

  it('throws when input is given without an input class', async () => {
    await expect(service.noArgs({})).rejects.toThrow(
      'Input class must be provided'
    );
  });

  it('throws when a value is returned without an output class', async () => {
    service.result = { a: 1 };
    await expect(service.noArgs()).rejects.toThrow(
      'Output class must be provided'
    );
  });
});
