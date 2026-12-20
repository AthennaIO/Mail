/**
 * @athenna/mail
 *
 * (c) Victor Tesoura Júnior <txsoura@athenna.io>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import type { SESv2ClientConfig } from '@aws-sdk/client-sesv2'

export type SesDriverOptions = SESv2ClientConfig & {
  /**
   * The driver of the mailer.
   */
  driver?: string

  /**
   * The SES configuration set applied to all the messages. Use it
   * to receive the bounce and complaint events.
   */
  configurationSetName?: string
}
