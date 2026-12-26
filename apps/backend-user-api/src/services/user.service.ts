import { Injectable } from '@nestjs/common'

import { UserAttributeRepo, UserRepo } from '@ft/repo'

import { userAttributeSchema, userProfileSchema } from '../schemas'

@Injectable()
export class UserService {
  constructor(
    private readonly userRepo: UserRepo,
    private readonly userAttributeRepo: UserAttributeRepo,
  ) {}

  async findAttributes(userId: number) {
    const attributes = await this.userAttributeRepo.findAllByUserId({ userId })
    return userAttributeSchema.array().parse(attributes)
  }

  async findById(id: number) {
    const user = await this.userRepo.findById({ id })
    return userProfileSchema.nullable().parse(user)
  }

  async findByEmail(email: string) {
    const user = await this.userRepo.findByEmail({ email })
    return userProfileSchema.nullable().parse(user)
  }
}
