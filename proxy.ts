/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */
import { NextRequest, NextResponse } from 'next/server';
import { resolvePathnameWithLocale } from '@/lib/locale/resolvePathnameWithLocale';

export function buildContentSecurityPolicy(
  nonce: string,
  env: Record<string, string | undefined> = process.env
) {
  // app/config cannot be imported in proxy, so read env vars directly.
  const AUTH_SERVER_URL = env.AUTH__ISSUER_URL ?? '';
  const SENTRY_SERVER = 'https://*.sentry.io';
  const SENTRY_CSP_ENDPOINT = env.CSP__SENTRY_REPORT_URI ?? '';
  const extra = (key: string) => env[`CSP__${key}`] ?? '';

  const cspHeader = `
    base-uri 'self';
    connect-src 'self' ${AUTH_SERVER_URL} ${SENTRY_SERVER} ${extra('CONNECT_SRC')};
    default-src 'self' ${SENTRY_SERVER};
    font-src 'self';
    form-action 'self' ${AUTH_SERVER_URL};
    frame-ancestors 'none';
    frame-src 'self' ${extra('FRAME_SRC')};
    img-src 'self' blob: data: ${extra('IMG_SRC')};
    object-src 'none';
    script-src 'self' 'nonce-${nonce}' ${
      env.NODE_ENV === 'production' ? '' : `'unsafe-eval'`
    } ${extra('SCRIPT_SRC')};
    style-src 'self' 'nonce-${nonce}' ${extra('STYLE_SRC')};
    upgrade-insecure-requests;
    ${SENTRY_CSP_ENDPOINT ? `report-uri ${SENTRY_CSP_ENDPOINT};` : ''}
    ${SENTRY_CSP_ENDPOINT ? 'report-to csp-endpoint;' : ''}
`;
  return cspHeader.replace(/\s{2,}/g, ' ').trim();
}

export function proxy(request: NextRequest) {
  const result = resolvePathnameWithLocale(
    request.nextUrl.pathname,
    request.headers.get('accept-language')
  );
  if (result.redirect) {
    return NextResponse.redirect(
      new URL(`${result.pathname}${request.nextUrl.search}`, request.url)
    );
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const contentSecurityPolicyHeaderValue = buildContentSecurityPolicy(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set(
    'Content-Security-Policy',
    contentSecurityPolicyHeaderValue
  );

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set(
    'Content-Security-Policy',
    contentSecurityPolicyHeaderValue
  );

  const SENTRY_CSP_ENDPOINT = process.env.CSP__SENTRY_REPORT_URI;
  if (SENTRY_CSP_ENDPOINT) {
    response.headers.set(
      'Report-To',
      JSON.stringify({
        group: 'csp-endpoint',
        max_age: 10886400,
        endpoints: [{ url: SENTRY_CSP_ENDPOINT }],
      })
    );
    response.headers.set(
      'Reporting-Endpoints',
      `csp-endpoint=${SENTRY_CSP_ENDPOINT}`
    );
  }

  return response;
}

export const config = {
  matcher: [
    {
      source:
        '/((?!api|_next/static|_next/image|favicon.ico|images|locales|__heartbeat__|__lbheartbeat__|__version__|monitoring).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
