/**
 * @jest-environment node
 */
/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { NextRequest } from 'next/server';
import { buildContentSecurityPolicy, proxy } from './proxy';

const buildRequest = (path: string, acceptLanguage = 'en') =>
  new NextRequest(`http://localhost:3060${path}`, {
    headers: { 'accept-language': acceptLanguage },
  });

describe('proxy', () => {
  it('redirects a path without a locale to the negotiated locale', () => {
    const response = proxy(buildRequest('/example?x=1', 'de'));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3060/de/example?x=1'
    );
  });

  it('passes a supported locale path through with a nonce-bearing CSP', () => {
    const response = proxy(buildRequest('/en'));
    const csp = response.headers.get('content-security-policy');
    const nonce = response.headers.get('x-middleware-request-x-nonce');

    expect(response.status).toBe(200);
    expect(nonce).toBeTruthy();
    expect(csp).toContain(`'nonce-${nonce}'`);
  });
});

describe('buildContentSecurityPolicy', () => {
  it('appends extra sources from CSP__* env vars', () => {
    const csp = buildContentSecurityPolicy('n', {
      AUTH__ISSUER_URL: 'https://accounts.example.com',
      CSP__CONNECT_SRC: 'https://api.example.com',
    });

    expect(csp).toContain(
      "connect-src 'self' https://accounts.example.com https://*.sentry.io https://api.example.com;"
    );
  });

  it('omits unsafe-eval in production', () => {
    expect(buildContentSecurityPolicy('n', { NODE_ENV: 'production' })).not.toContain(
      'unsafe-eval'
    );
  });

  it('adds report directives only when a report URI is set', () => {
    expect(buildContentSecurityPolicy('n', {})).not.toContain('report-uri');
    expect(
      buildContentSecurityPolicy('n', { CSP__SENTRY_REPORT_URI: 'https://r.example.com' })
    ).toContain('report-uri https://r.example.com; report-to csp-endpoint;');
  });
});
