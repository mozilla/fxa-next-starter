/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { LoadingSpinner } from '@/components/LoadingSpinner';

export default function GenericLoading() {
  return (
    <div className="flex justify-center items-center fixed inset-0">
      <LoadingSpinner className="h-10" />
    </div>
  );
}
