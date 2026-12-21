/**
 * @athenna/mail
 *
 * (c) João Lenon <lenon@athenna.io>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { Mail } from '#src'
import { Path } from '@athenna/common'
import { BaseTest } from '#tests/helpers/BaseTest'
import { createServer, type Server } from 'node:http'
import { SesDriver } from '#src/drivers/SesDriver'
import type { Context } from '@athenna/test/types'
import { Test, BeforeEach, AfterEach } from '@athenna/test'

export default class SesDriverTest extends BaseTest {
  public server: Server
  public status = 200
  public requests: { url: string; body: any; raw: string }[] = []

  @BeforeEach()
  public async startSes() {
    this.status = 200
    this.requests = []
    this.server = createServer((request, response) => {
      const chunks = []

      request.on('data', chunk => chunks.push(chunk))
      request.on('end', () => {
        const body = JSON.parse(Buffer.concat(chunks).toString())
        const raw = Buffer.from(body.Content.Raw.Data, 'base64').toString()

        this.requests.push({ url: request.url, body, raw })

        response.writeHead(this.status, {
          'content-type': 'application/json',
          ...(this.status === 200 ? {} : { 'x-amzn-errortype': 'MessageRejected' })
        })
        response.end(JSON.stringify(this.status === 200 ? { MessageId: 'ses-id' } : { message: 'not verified' }))
      })
    })

    await new Promise<void>(resolve => this.server.listen(5026, resolve))
  }

  @AfterEach()
  public async stopSes() {
    this.server.closeAllConnections()
    await new Promise(resolve => this.server.close(resolve))
  }

  @Test()
  public async shouldBeAbleToSendEmailsUsingSes({ assert }: Context) {
    const result = await Mail.mailer('ses')
      .from('Athenna <no-reply@athenna.io>')
      .to('lenon@athenna.io')
      .replyTo('support@athenna.io')
      .subject('Olá, João!')
      .content('<h1>Hello from Athenna</h1>')
      .send()

    const [{ url, body, raw }] = this.requests

    assert.lengthOf(this.requests, 1)
    assert.deepEqual(url, '/v2/email/outbound-emails')
    assert.deepEqual(body.FromEmailAddress, 'Athenna <no-reply@athenna.io>')
    assert.deepEqual(body.Destination, { ToAddresses: ['lenon@athenna.io'] })
    assert.deepEqual(body.ConfigurationSetName, 'athenna')
    assert.include(raw, 'Reply-To: support@athenna.io')
    assert.include(raw, '<h1>Hello from Athenna</h1>')
    assert.deepEqual(result.messageId, '<ses-id@sa-east-1.amazonses.com>')
  }

  @Test()
  public async shouldNotExposeTheBccInTheHeadersOfTheMessage({ assert }: Context) {
    await Mail.mailer('ses')
      .from('no-reply@athenna.io')
      .to('lenon@athenna.io')
      .bcc('hidden@athenna.io')
      .content('Hello')
      .send()

    assert.deepEqual(this.requests[0].body.Destination.ToAddresses, ['lenon@athenna.io', 'hidden@athenna.io'])
    assert.notInclude(this.requests[0].raw, 'hidden@athenna.io')
  }

  @Test()
  public async shouldBeAbleToSendViewsMarkdownAndAttachmentsUsingSes({ assert }: Context) {
    await Mail.mailer('ses')
      .from('no-reply@athenna.io')
      .to('lenon@athenna.io')
      .view('mail/html', { name: 'Athenna' })
      .attachment({ path: Path.fixtures('attachments/file.txt') })
      .send()

    await Mail.mailer('ses')
      .from('no-reply@athenna.io')
      .to('lenon@athenna.io')
      .content('# Hello', { type: 'markdown' })
      .send()

    assert.include(this.requests[0].raw, 'filename=file.txt')
    assert.include(this.requests[1].raw, '<h1>Hello</h1>')
    assert.notInclude(this.requests[1].raw, 'file.txt')
  }

  @Test()
  public async shouldSendTheMarkdownAsHtmlAndItsSourceAsTheText({ assert }: Context) {
    await Mail.mailer('ses')
      .from('no-reply@athenna.io')
      .to('lenon@athenna.io')
      .content('# Hello\n\nA **bold** word', { type: 'markdown' })
      .send()

    await Mail.mailer('ses')
      .from('no-reply@athenna.io')
      .to('lenon@athenna.io')
      .view('mail/markdown', { name: 'Athenna' }, { type: 'markdown' })
      .send()

    assert.include(this.requests[0].raw, '<h1>Hello</h1>')
    assert.include(this.requests[0].raw, '<strong>bold</strong>')
    assert.include(this.requests[0].raw, 'A **bold** word')
    assert.notInclude(this.requests[0].raw, 'markdown')
    assert.include(this.requests[1].raw, '<h1>Hello Athenna!</h1>')
  }

  @Test()
  public async shouldKeepTheHtmlWhenAMarkdownIsAlsoGiven({ assert }: Context) {
    await Mail.mailer('ses')
      .from('no-reply@athenna.io')
      .to('lenon@athenna.io')
      .content('<p>Mine</p>')
      .content('# Hello', { type: 'markdown' })
      .send()

    assert.include(this.requests[0].raw, '<p>Mine</p>')
    assert.notInclude(this.requests[0].raw, '<h1>Hello</h1>')
  }

  @Test()
  public async shouldThrowTheErrorOfSesWhenTheMessageIsRejected({ assert }: Context) {
    this.status = 400

    const mail = Mail.mailer('ses').from('no-reply@athenna.io').to('lenon@athenna.io').content('Hello')

    await assert.rejects(() => mail.send(), 'not verified')
  }

  @Test()
  public async shouldReuseTheSameSesClientBetweenMessages({ assert }: Context) {
    const transportOf = () => (Mail.mailer('ses').driver as any).transport

    const [first, second] = [transportOf(), transportOf()]

    assert.isTrue(first === second)
  }

  @Test()
  public async shouldLetTheSdkFindTheCredentialsWhenTheyAreEmpty({ assert }: Context) {
    const config = SesDriver.toClientConfig({
      driver: 'ses',
      region: '',
      configurationSetName: 'athenna',
      credentials: { accessKeyId: '', secretAccessKey: '' }
    })

    assert.deepEqual(config, {})
  }
}
