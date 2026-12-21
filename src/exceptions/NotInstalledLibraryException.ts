/**
 * @athenna/mail
 *
 * (c) João Lenon <lenon@athenna.io>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { Exception } from '@athenna/common'

export class NotInstalledLibraryException extends Exception {
  public constructor(library: string, purpose: string) {
    super({
      status: 500,
      code: 'E_NOT_INSTALLED_LIBRARY_ERROR',
      message: `The ${library} library is not installed.`,
      help: `Install it to ${purpose}: npm install ${library}`
    })
  }
}
