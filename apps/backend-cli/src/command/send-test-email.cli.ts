import { Injectable } from '@nestjs/common'
import { Command, InvalidArgumentError } from 'commander'

import { createMailer } from '@ft/mailer'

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
        await createMailer().sendMail({
          to,
          subject: 'Anna Alekhina — тестовое письмо',
          text: 'Если вы получили это письмо, отправка через SMTP работает.',
        })
        console.log(`SMTP-сервер принял письмо для ${to}`)
      })
  }
}
