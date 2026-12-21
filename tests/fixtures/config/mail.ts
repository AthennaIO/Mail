/**
 * @athenna/mail
 *
 * (c) João Lenon <lenon@athenna.io>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

export default {
  default: 'smtp',

  mailers: {
    smtp: {
      driver: 'smtp',
      host: 'localhost',
      port: 5025,
      tls: {
        rejectUnauthorized: false
      }
    },
    smtpPool: {
      driver: 'smtp',
      pool: true,
      host: 'localhost',
      port: 5025,
      tls: {
        rejectUnauthorized: false
      }
    },
    ses: {
      driver: 'ses',
      region: 'sa-east-1',
      endpoint: 'http://localhost:5026',
      maxAttempts: 1,
      configurationSetName: 'athenna',
      credentials: {
        accessKeyId: 'key',
        secretAccessKey: 'secret'
      }
    },
    nullDriver: {
      driver: 'not-found'
    }
  }
}
