/**
 * @athenna/mail
 *
 * (c) João Lenon <lenon@athenna.io>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { MailImpl } from '#src'
import { ServiceProvider } from '@athenna/ioc'
import { NodemailerDriver } from '#src/drivers/NodemailerDriver'

export class MailProvider extends ServiceProvider {
  public register() {
    this.container.transient('Athenna/Core/Mail', MailImpl)
  }

  public async shutdown() {
    NodemailerDriver.closeTransports()
  }
}
