/**
 * @athenna/mail
 *
 * (c) Victor Tesoura Júnior <txsoura@athenna.io>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import type { SmtpDriverOptions } from '#src/types'
import { NodemailerDriver } from '#src/drivers/NodemailerDriver'

export class SmtpDriver extends NodemailerDriver {
  /**
   * Creates a new instance of SmtpDriver.
   */
  public constructor(options: SmtpDriverOptions) {
    const create = () => NodemailerDriver.createTransport(options)

    super(
      options.pool
        ? NodemailerDriver.shareTransport(
            `smtp:${JSON.stringify(options)}`,
            create
          )
        : create()
    )
  }
}
