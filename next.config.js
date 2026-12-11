/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

//@ts-check

const { withSentryConfig } = require('@sentry/nextjs/config');
const { version } = require('./package.json');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  turbopack: {},
  env: {
    version,
  },
  distDir: 'build',
  serverExternalPackages: [
    '@google-cloud/opentelemetry-cloud-trace-exporter',
    '@nestjs/common',
    '@nestjs/core',
    '@opentelemetry',
    '@sentry',
    '@sentry/node',
    'class-transformer',
    'class-validator',
    'hot-shots',
    'jsdom',
    'nest-typed-config',
    'nest-winston',
    'winston',
  ],
  experimental: {
    serverMinification: false, // https://github.com/vercel/next.js/issues/59594
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
};

/** @type {import('@sentry/nextjs').SentryBuildOptions} */
const sentryOptions = {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  // Must stay excluded from the proxy matcher, or client error reporting breaks.
  tunnelRoute: '/monitoring',
};

module.exports = withSentryConfig(nextConfig, sentryOptions);
