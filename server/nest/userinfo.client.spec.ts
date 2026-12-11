/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { Test } from '@nestjs/testing';
import { MockLoggerProvider } from '@/server/log';
import { StatsDService } from '@/server/metrics';
import { UserinfoClient } from './userinfo.client';
import { UserinfoClientConfig } from './userinfo.config';
import { MalformedUserinfoError, UserinfoRequestError } from './userinfo.error';

describe('UserinfoClient', () => {
  const statsd = { increment: jest.fn(), timing: jest.fn() };
  const fetchMock = jest.fn();
  let client: UserinfoClient;

  beforeEach(async () => {
    jest.resetAllMocks();
    global.fetch = fetchMock;
    const testingModule = await Test.createTestingModule({
      providers: [
        UserinfoClient,
        MockLoggerProvider,
        { provide: StatsDService, useValue: statsd },
        { provide: UserinfoClientConfig, useValue: { timeoutMs: 1000 } },
      ],
    }).compile();
    client = testingModule.get(UserinfoClient);
  });

  it('sends the access token and returns the userinfo', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ uid: 'abc', email: 'a@example.com' }),
    });

    await expect(
      client.getUserinfo('https://profile.example.com/v1/profile', 'token')
    ).resolves.toEqual({ uid: 'abc', email: 'a@example.com' });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://profile.example.com/v1/profile',
      expect.objectContaining({ headers: { Authorization: 'Bearer token' } })
    );
  });

  it('throws UserinfoRequestError on a non-2xx response', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401 });

    await expect(client.getUserinfo('https://x', 't')).rejects.toBeInstanceOf(
      UserinfoRequestError
    );
    expect(statsd.increment).toHaveBeenCalledWith('userinfo_client', {
      type: 'get_userinfo_error',
    });
  });

  it('throws MalformedUserinfoError when uid is missing', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({}) });

    await expect(client.getUserinfo('https://x', 't')).rejects.toBeInstanceOf(
      MalformedUserinfoError
    );
  });
});
