import { Injectable } from '@nestjs/common'
import type { Command } from 'commander'

@Injectable()
export class TestCli {
  register(program: Command) {
    program
      .command('test [name]')
      .description('Проверить запуск CLI')
      .action((name = 'world') => {
        console.log(`hello, ${name}!`)
      })
  }
}
