/**
 * @athenna/mail
 *
 * (c) Victor Tesoura Júnior <txsoura@athenna.io>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import {
  SESv2Client,
  SendEmailCommand,
  type SESv2ClientConfig
} from '@aws-sdk/client-sesv2'

import { Json } from '@athenna/common'
import type { SesDriverOptions } from '#src/types'
import { NodemailerDriver } from '#src/drivers/NodemailerDriver'

export class SesDriver extends NodemailerDriver {
  /**
   * Creates a new instance of SesDriver.
   */
  public constructor(options: SesDriverOptions) {
    super(
      NodemailerDriver.shareTransport(`ses:${JSON.stringify(options)}`, () =>
        NodemailerDriver.createTransport({
          SES: {
            sesClient: new SESv2Client(SesDriver.toClientConfig(options)),
            SendEmailCommand
          }
        })
      )
    )

    if (options.configurationSetName) {
      this.message.ses = { ConfigurationSetName: options.configurationSetName }
    }
  }

  /**
   * Strip the options that belong to the driver, and not to the SDK.
   * Empty credentials are also removed, so the SDK looks for them in
   * its default chain (env, shared file, IAM role).
   */
  public static toClientConfig(options: SesDriverOptions): SESv2ClientConfig {
    const config: any = Json.omit(options as any, [
      'driver',
      'configurationSetName'
    ])
    const { accessKeyId, secretAccessKey } = config.credentials || {}

    if (!accessKeyId && !secretAccessKey) {
      delete config.credentials
    }

    if (!config.region) {
      delete config.region
    }

    return config
  }
}
