# fxa-next-starter

A Next.js App Router app built on the architecture of Mozilla's `payments-next`
(mozilla/fxa `apps/payments/next`), with no monorepo dependencies. The shared
FxA libraries it relies on are copied into `server/` and `lib/`.

<!-- init:remove-start -->
## Create a new app from this starter

1. Copy the starter without its git history. Use one of:
   - GitHub: "Use this template", or
     `gh repo create my-app --template <org>/fxa-next-starter --clone`
   - `npx degit <org>/fxa-next-starter my-app`
   - Next.js: `npx create-next-app@latest my-app --use-npm --example https://github.com/<org>/fxa-next-starter`
     (the repo must be public; use npm so `.npmrc` and `package-lock.json` apply)
2. Rename it. Add `--port` if 3060 clashes with something you run. Add
   `--remove-example` to delete the greeting example:

   ```sh
   cd my-app
   npm install
   npm run init -- --name my-app --title "My App" --port 3070 --remove-example
   ```

   `init` sets the app name in `package.json`, `.env` (Sentry, StatsD and OTel
   names), the page title, CI and this README. It sets the port in the dev and
   start scripts, `.env`, the Dockerfile and tests. Then it deletes itself and
   this section.
3. Continue with "Getting started" below.

<!-- init:remove-end -->

## What's included

- **Embedded NestJS application context.** One Nest app per server process,
  started from `instrumentation.ts`. Server actions reach it only through
  `NextJSActionsService`.
- **FxA sign-in with NextAuth (Auth.js v5).** An `fxa` OAuth provider, userinfo
  fetched through Nest, a redirect allowlist, and handling for `prompt=none` and
  `newAccount` callbacks.
- **Typed configuration.** Environment variables are validated with
  class-validator at boot. `AUTH__CLIENT_ID` maps to `config.auth.clientId`.
- **Security headers.** A per-request CSP nonce, set in `proxy.ts`, and HSTS.
- **Locale routing.** Paths are prefixed with the locale (`/en/...`). The proxy
  negotiates the locale from `Accept-Language`. Strings use Fluent, with `en.ftl`
  files next to the code that uses them.
- **Observability.**
  - Sentry on the server and in the browser, with exception sanitization.
  - OpenTelemetry with PII filtering.
  - StatsD timings.
  - Winston logs: mozlog/Heka JSON in production, readable output in dev.
- **Dockerflow endpoints.** `/__heartbeat__`, `/__lbheartbeat__`, `/__version__`.
- **Tooling.** Tailwind with the FxA preset, Jest with SWC, ESLint, a
  standalone-output Dockerfile, and GitHub Actions CI.

## Getting started

Requires Node 24 or newer.

```sh
npm install
cp .env .env.local   # then fill in AUTH__CLIENT_ID, AUTH__CLIENT_SECRET, AUTH_SECRET
npm run dev          # http://localhost:3060
```

`.env` is committed and holds non-secret local defaults. The build also reads
it. Real values go in `.env.local`, which is gitignored. Deployments must set
every value through real environment variables. In particular, never ship the
placeholder `AUTH_SECRET` or `AUTH__CLIENT_SECRET`.

### Signing in against a local FxA stack

1. Start FxA from mozilla/fxa (`yarn start mza`).
2. Register an OAuth client with the redirect URI
   `http://localhost:3060/api/auth/callback/fxa`.
3. Put its id and secret in `.env.local`.

The `AUTH__*` URLs in `.env` already point at the default local FxA ports.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | `next dev`, plus a watcher that reinitializes Nest when `server/**` changes and re-merges `en.ftl` files |
| `npm run build` | Merge l10n, then `next build` (standalone output in `build/standalone`) |
| `npm start` | Run the standalone server, loading `.env.local` and `.env` |
| `npm test` / `npm run lint` / `npm run typecheck` | Checks |
| `npm run l10n:merge` | Bundle `app/**/en.ftl` and `components/**/en.ftl` into `public/locales/en/main.ftl` |

## Layout

```
app/                 routes, layouts, server actions (app/actions)
auth.ts              NextAuth instance (handlers, auth, signIn, signOut)
config/              typed app config (extends the Nest RootConfig)
proxy.ts             locale redirect + CSP
instrumentation.ts   boot: Sentry → Nest → OTel → console patching → auth
server/
  nest/              AppModule, AppSingleton (getApp), NextJSActionsService, DTO validators
  auth/              setupAuth, session helpers, redirect allowlist
  l10n/              server-side Fluent localizer (RSC)
  log/ metrics/ otel/ error/ pii/ util/
lib/                 code that runs in the browser too: l10n utils, locale resolution, Sentry, providers
components/          UI components
locales-src/         branding.ftl and the FTL license header
```

## Adding a server capability

1. Write an `@Injectable()` provider under `server/` and register it in
   `server/nest/app.module.ts`. If it needs config, add a config class to
   `RootConfig` in `server/nest/config.ts`. Env vars map to config by name:
   `MY_CLIENT_CONFIG__URL` becomes `myClientConfig.url`.
2. Add a method to `NextJSActionsService` and decorate it, in this order:

   ```ts
   @SanitizeExceptions()                              // log + Sentry; clients see a generic error
   @CaptureTimingWithStatsD()                         // timing metric
   @NextIOValidator(MyActionArgs, MyActionResult)     // validate DTOs on the way in and out
   async myAction(args: { ... }) { ... }
   ```

3. Expose it with a `'use server'` function in `app/actions/` that calls
   `getApp().getActionsService().myAction(...)`.

Keep providers out of `AppSingleton`. Everything goes through
`NextJSActionsService`.

## Client configuration

Don't use `NEXT_PUBLIC_*` variables: they are inlined at build time, so one
image could not serve several environments. Pass values from the server config
through `ConfigProvider` (see `app/[locale]/layout.tsx`).

## CSP

The baseline policy allows `'self'`, the FxA auth server and Sentry. To add
sources per directive, set space-separated values in
`CSP__CONNECT_SRC`, `CSP__IMG_SRC`, `CSP__SCRIPT_SRC`, `CSP__FRAME_SRC` or
`CSP__STYLE_SRC`. Inline scripts and styles need the nonce from the `x-nonce`
request header.

## Docker

```sh
docker build -t fxa-next-starter .
docker run --env-file .env -p 3060:3060 fxa-next-starter
```

## Not included

The payments domain code (Stripe, PayPal, CMS, cart) and Glean telemetry are
not included. To add Glean, follow `libs/payments/metrics` in mozilla/fxa.
