import { Module } from '@nestjs/common'

import { AppCliService } from './app-cli.service.js'
import * as command from './command/index.js'

@Module({
  providers: [AppCliService, ...Object.values(command)],
})
export class AppCliModule {}
