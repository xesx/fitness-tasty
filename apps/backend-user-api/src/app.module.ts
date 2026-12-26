import { Module } from '@nestjs/common'
import { minutes, ThrottlerModule } from '@nestjs/throttler'

import {
  AuthRepoModule,
  RepoTransactionModule,
  UserAttributeRepoModule,
  UserRepoModule,
} from '@ft/repo'

import {
  AppController,
  AuthController,
  RegistrationController,
  UserController,
} from './controllers'
import { SessionGuard } from './guards'
import { AuthService, RegistrationService, UserService } from './services'

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 1000 }]),
    AuthRepoModule,
    UserAttributeRepoModule,
    UserRepoModule,
    RepoTransactionModule,
  ],
  controllers: [AppController, AuthController, RegistrationController, UserController],
  providers: [AuthService, RegistrationService, UserService, SessionGuard],
})
export class AppModule {}
