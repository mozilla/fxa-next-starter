/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const ROOT = new URL('..', import.meta.url).pathname;
const STARTER_NAME = 'fxa-next-starter';
const STARTER_TITLE = 'FxA Next.js starter';
const STARTER_PORT = '3060';

const { values } = parseArgs({
  options: {
    name: { type: 'string' },
    port: { type: 'string', default: STARTER_PORT },
    title: { type: 'string' },
    'remove-example': { type: 'boolean', default: false },
  },
});

function fail(message) {
  console.error(`[init] ${message}`);
  console.error(
    'Usage: npm run init -- --name my-app [--port 3070] [--title "My App"] [--remove-example]'
  );
  process.exit(1);
}

const name = values.name;
if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
  fail('--name is required and must be lowercase kebab-case (e.g. my-app).');
}
if (!/^\d{2,5}$/.test(values.port)) {
  fail('--port must be a number.');
}
const port = values.port;
const title = values.title ?? name;

const read = (file) => readFileSync(join(ROOT, file), 'utf8');
const write = (file, content) => writeFileSync(join(ROOT, file), content);

function edit(file, transform) {
  const before = read(file);
  const after = transform(before);
  if (after !== before) write(file, after);
}

function replaceExact(source, from, to, file) {
  if (!source.includes(from)) fail(`Expected text not found in ${file}; was it already edited?`);
  return source.replace(from, to);
}

const replaceAll = (from, to) => (s) => s.split(from).join(to);

const NAME_FILES = ['.env', '.github/workflows/ci.yml', 'README.md'];
const TITLE_FILES = ['app/layout.tsx', 'app/[locale]/en.ftl', 'app/[locale]/page.tsx'];
const PORT_FILES = [
  '.env',
  'Dockerfile',
  'README.md',
  'package.json',
  'proxy.test.ts',
  'scripts/dev-watch.mjs',
  'scripts/start-standalone.mjs',
];

edit('README.md', (s) =>
  s.replace(/<!-- init:remove-start -->[\s\S]*?<!-- init:remove-end -->\n*/g, '')
);
for (const file of NAME_FILES) edit(file, replaceAll(STARTER_NAME, name));
for (const file of TITLE_FILES) edit(file, replaceAll(STARTER_TITLE, title));
for (const file of PORT_FILES) edit(file, replaceAll(STARTER_PORT, port));

if (values['remove-example']) {
  const service = 'server/nest/nextjs-actions.service.ts';
  edit(service, (s) => {
    s = replaceExact(
      s,
      "import { GetGreetingArgs } from './validators/GetGreetingArgs';\nimport { GetGreetingResult } from './validators/GetGreetingResult';\n",
      '',
      service
    );
    return replaceExact(
      s,
      '  @SanitizeExceptions()\n  @CaptureTimingWithStatsD()\n  @NextIOValidator(GetGreetingArgs, GetGreetingResult)\n  async getGreeting(args: { name: string }) {\n    return { message: `Hello, ${args.name}` };\n  }\n\n',
      '',
      service
    );
  });
  for (const file of [
    'server/nest/validators/GetGreetingArgs.ts',
    'server/nest/validators/GetGreetingResult.ts',
    'app/actions/greeting.ts',
  ]) {
    rmSync(join(ROOT, file));
  }
  const page = 'app/[locale]/page.tsx';
  edit(page, (s) => {
    s = replaceExact(s, "import { getGreetingAction } from '../actions/greeting';\n", '', page);
    s = replaceExact(
      s,
      "  const { message } = await getGreetingAction(\n    session?.user?.name ?? session?.user?.email ?? 'stranger'\n  );\n",
      '',
      page
    );
    return replaceExact(s, '      <p data-testid="greeting">{message}</p>\n', '', page);
  });
}

edit('package.json', (s) => {
  const pkg = JSON.parse(s);
  pkg.name = name;
  delete pkg.scripts.init;
  return JSON.stringify(pkg, null, 2) + '\n';
});
if (existsSync(join(ROOT, 'package-lock.json'))) {
  edit('package-lock.json', (s) => {
    const lock = JSON.parse(s);
    lock.name = name;
    if (lock.packages?.['']) lock.packages[''].name = name;
    return JSON.stringify(lock, null, 2) + '\n';
  });
}
rmSync(new URL(import.meta.url).pathname);

console.log(`[init] ${name} is ready on port ${port}. Next steps:
  npm install
  cp .env .env.local   # fill in AUTH__CLIENT_ID, AUTH__CLIENT_SECRET, AUTH_SECRET
  npm run dev`);
