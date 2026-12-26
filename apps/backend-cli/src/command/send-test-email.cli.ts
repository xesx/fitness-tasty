import { Injectable } from '@nestjs/common'
import { Command, InvalidArgumentError } from 'commander'

import lib from '@ft/lib'

@Injectable()
export class SendTestEmailCli {
  register(program: Command) {
    program
      .command('send-test-email')
      .description('Отправить тестовое письмо через SMTP')
      .argument('<email>', 'Адрес получателя', (email: string) => {
        if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
          throw new InvalidArgumentError('Укажите один адрес электронной почты.')
        }

        return email
      })
      .action(async (to: string) => {
        const mailer = lib.mailer.createMailer({
          host: lib.env.required('SMTP_HOST'),
          port: Number(lib.env.required('SMTP_PORT')),
          user: lib.env.required('SMTP_USER'),
          password: lib.env.required('SMTP_PASSWORD'),
          from: lib.env.required('SMTP_FROM'),
          domain: lib.env.required('SMTP_DOMAIN'),
        })
        // const data = { recipient: to }
        // const [html, text] = await Promise.all([
        //   lib.templater.renderTemplate({ name: 'test.html', data }),
        //   lib.templater.renderTemplate({ name: 'test.txt', data }),
        // ])
        const data = {
          recipient: to,
          confirmationUrl: 'https://annaalekhina.ru?code=someconfimationcode',
        }
        const html = await lib.templater.renderTemplate({ name: 'confirm-email.html', data })

        const _awaitedDelivery = await mailer.sendMail({
          to,
          subject: 'Anna Alekhina — email confirmation',
          html,
          // text,
        })
        console.log(`SMTP-сервер принял письмо для ${to}`)
      })
  }
}
