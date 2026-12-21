import { Module } from '@nestjs/common'
import { minutes, ThrottlerModule } from '@nestjs/throttler'
import { AppController } from './app.controller'
import { AuthController } from './auth/auth.controller'
import { AuthService } from './auth/auth.service'
import { SessionGuard } from './auth/session.guard'
import { PrismaService } from './prisma.service'

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 10 }])],
  controllers: [AppController, AuthController],
  providers: [AuthService, PrismaService, SessionGuard],
})
export class AppModule {}
