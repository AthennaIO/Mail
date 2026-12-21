/**
 * @athenna/mail
 *
 * (c) Victor Tesoura Júnior <txsoura@athenna.io>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import type { SMTPTransportOptions } from 'nodemailer/lib/smtp-transport'

export type SmtpDriverOptions = SMTPTransportOptions & {
  /**
   * The driver of the mailer.
   */
  driver?: string

  /**
   * Keep the connections open and reuse them between the messages.
   */
  pool?: boolean
}
