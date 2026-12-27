import { Module } from '@nestjs/common'

import { PrismaLibModule } from '@ft/prisma'

import { DiaryRepo } from './diary.repo.js'

@Module({ imports: [PrismaLibModule], providers: [DiaryRepo], exports: [DiaryRepo] })
export class DiaryRepoModule {}
