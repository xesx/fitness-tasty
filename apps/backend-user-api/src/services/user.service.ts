import { Injectable } from '@nestjs/common'

import { UserRepo } from '@ft/repo'

import { userProfileSchema } from '../schemas'

@Injectable()
export class UserService {
  constructor(private readonly userRepo: UserRepo) {}

  async findById(id: number) {
    const user = await this.userRepo.findById(id)
    return userProfileSchema.nullable().parse(user)
  }

  async findByEmail(email: string) {
    const user = await this.userRepo.findByEmail(email)
    return userProfileSchema.nullable().parse(user)
  }
}
