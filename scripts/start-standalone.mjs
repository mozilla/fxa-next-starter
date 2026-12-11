/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const STANDALONE = join(ROOT, 'build', 'standalone');

cpSync(join(ROOT, 'public'), join(STANDALONE, 'public'), { recursive: true });
cpSync(join(ROOT, 'build', 'static'), join(STANDALONE, 'build', 'static'), { recursive: true });

for (const file of ['.env.local', '.env']) {
  if (existsSync(join(ROOT, file))) process.loadEnvFile(join(ROOT, file));
}

process.env.PORT ??= '3060';
process.chdir(STANDALONE);
await import(join(STANDALONE, 'server.js'));
