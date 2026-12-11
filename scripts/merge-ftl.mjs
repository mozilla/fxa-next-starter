/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const LOCALES_DIR = join(ROOT, 'public', 'locales');
const SOURCE_DIRS = ['app', 'components'];
const BUNDLES = ['branding.ftl', 'app.ftl'];

function findFtl(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return findFtl(full);
    return entry === 'en.ftl' ? [full] : [];
  });
}

const header = readFileSync(join(ROOT, 'locales-src', 'license.header'), 'utf8');
const sources = SOURCE_DIRS.flatMap((d) => findFtl(join(ROOT, d))).sort();
const enDir = join(LOCALES_DIR, 'en');
mkdirSync(enDir, { recursive: true });
writeFileSync(
  join(enDir, 'app.ftl'),
  header + sources.map((f) => `\n# ${relative(ROOT, f)}\n${readFileSync(f, 'utf8')}`).join('')
);
writeFileSync(join(enDir, 'branding.ftl'), readFileSync(join(ROOT, 'locales-src', 'branding.ftl')));

for (const locale of readdirSync(LOCALES_DIR)) {
  const dir = join(LOCALES_DIR, locale);
  if (!statSync(dir).isDirectory()) continue;
  const parts = BUNDLES.map((b) => join(dir, b)).filter(existsSync);
  writeFileSync(join(dir, 'main.ftl'), parts.map((p) => readFileSync(p, 'utf8')).join('\n'));
}

console.log(`[l10n] merged ${sources.length} en.ftl files`);
