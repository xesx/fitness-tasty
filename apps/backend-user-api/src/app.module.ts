import { Module } from '@nestjs/common'
import { minutes, ThrottlerModule } from '@nestjs/throttler'

import { AuthRepoModule, RepoTransactionModule, UserRepoModule } from '@ft/repo'

import { AppController } from './app.controller'
import { AuthController } from './auth/auth.controller'
import { AuthService } from './auth/auth.service'
import { SessionGuard } from './auth/session.guard'

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 1000 }]),
    AuthRepoModule,
    UserRepoModule,
    RepoTransactionModule,
  ],
  controllers: [AppController, AuthController],
  providers: [AuthService, SessionGuard],
})
export class AppModule {}
