/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { watch } from 'chokidar';
import { spawn } from 'node:child_process';

const PORT = process.env.PORT ?? 3060;
const RESTART_URL = `http://localhost:${PORT}/api/dev/nestapp/restart`;

let timer;
const debounce = (fn) => {
  clearTimeout(timer);
  timer = setTimeout(fn, 300);
};

watch(['server'], { ignoreInitial: true, ignored: /\.(spec|test)\.ts$/ }).on('all', () =>
  debounce(async () => {
    try {
      await fetch(RESTART_URL);
      console.log('[dev-watch] Nest app reinitialized');
    } catch (err) {
      console.error('[dev-watch] restart failed', err.message);
    }
  })
);

watch(['app', 'components'], { ignoreInitial: true })
  .on('all', (_event, path) => {
    if (path.endsWith('en.ftl')) {
      debounce(() => spawn('node', ['scripts/merge-ftl.mjs'], { stdio: 'inherit' }));
    }
  });
