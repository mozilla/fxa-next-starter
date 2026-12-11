/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { join } from 'path';
import type { Config } from 'tailwindcss';

export default <Partial<Config>>{
  presets: [require('./tailwind.preset.js')],
  content: [join(__dirname, '{app,components}/**/*!(*.stories|*.spec|*.test).{ts,tsx,html}')],
};
