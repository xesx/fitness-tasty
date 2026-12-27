import { Module } from '@nestjs/common'
import { minutes, ThrottlerModule } from '@nestjs/throttler'

import {
  AuthRepoModule,
  RepoTransactionModule,
  UserAttributeRepoModule,
  UserConfirmationRepoModule,
  UserRepoModule,
} from '@ft/repo'

import {
  AppController,
  AuthController,
  RegistrationController,
  UserController,
} from './controllers'
import { SessionGuard } from './guards'
import {
  AuthService,
  EmailConfirmationService,
  MailerService,
  PasswordResetService,
  RegistrationService,
  UserService,
} from './services'

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 1000 }]),
    AuthRepoModule,
    UserAttributeRepoModule,
    UserConfirmationRepoModule,
    UserRepoModule,
    RepoTransactionModule,
  ],
  controllers: [AppController, AuthController, RegistrationController, UserController],
  providers: [
    AuthService,
    EmailConfirmationService,
    MailerService,
    PasswordResetService,
    RegistrationService,
    UserService,
    SessionGuard,
  ],
})
export class AppModule {}
