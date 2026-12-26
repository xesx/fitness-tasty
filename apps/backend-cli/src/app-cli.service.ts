import { Injectable } from '@nestjs/common'
import { ModuleRef } from '@nestjs/core'
import { Command } from 'commander'

import * as commands from './command/index.js'

@Injectable()
export class AppCliService {
  constructor(private readonly moduleRef: ModuleRef) {}

  async run(argv: string[]) {
    const program = new Command()
      .name('backend-cli')
      .description('Внутренние команды Fitness Tasty')
      .exitOverride()

    for (const command of Object.values(commands)) {
      this.moduleRef.get(command).register(program)
    }

    const _awaitedCommand = await program.parseAsync(argv)
  }
}
