import { Module } from '@nestjs/common'
import { minutes, ThrottlerModule } from '@nestjs/throttler'

import {
  AuthRepoModule,
  DiaryRepoModule,
  RepoTransactionModule,
  SystemSettingRepoModule,
  UserAttributeRepoModule,
  UserConfirmationRepoModule,
  UserIndicatorRepoModule,
  UserRepoModule,
} from '@ft/repo'

import {
  AppController,
  AuthController,
  DiaryController,
  RegistrationController,
  SystemSettingsController,
  UserController,
} from './controllers'
import { SessionGuard } from './guards'
import {
  AuthService,
  DiaryService,
  EmailConfirmationService,
  MailerService,
  PasswordResetService,
  PrivateS3erService,
  PublicS3erService,
  RegistrationService,
  UserService,
} from './services'

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 1000 }]),
    AuthRepoModule,
    DiaryRepoModule,
    SystemSettingRepoModule,
    UserAttributeRepoModule,
    UserConfirmationRepoModule,
    UserIndicatorRepoModule,
    UserRepoModule,
    RepoTransactionModule,
  ],
  controllers: [
    AppController,
    AuthController,
    DiaryController,
    RegistrationController,
    SystemSettingsController,
    UserController,
  ],
  providers: [
    AuthService,
    DiaryService,
    EmailConfirmationService,
    MailerService,
    PasswordResetService,
    PrivateS3erService,
    PublicS3erService,
    RegistrationService,
    UserService,
    SessionGuard,
  ],
})
export class AppModule {}
