import { Injectable } from '@nestjs/common'

import { USER_ATTRIBUTE_DEFAULTS, UserAttributeKey, UserAttributeRepo, UserRepo } from '@ft/repo'

import { type UpdateProfileDto, userAttributeSchema, userProfileSchema } from '../schemas'

@Injectable()
export class UserService {
  constructor(
    private readonly userRepo: UserRepo,
    private readonly userAttributeRepo: UserAttributeRepo,
  ) {}

  async updateProfile({
    id,
    firstName,
    lastName,
    middleName,
    gender,
    birthDate,
    phone,
  }: UpdateProfileDto & { id: number }) {
    const user = await this.userRepo.update({
      id,
      firstName,
      lastName,
      middleName,
      gender,
      birthDate: typeof birthDate === 'string' ? new Date(birthDate) : birthDate,
      phone,
    })
    return userProfileSchema.parse(user)
  }

  async findAttributes(userId: number) {
    const attributes = await this.userAttributeRepo.findAllByUserId({ userId })
    const byKey = new Map(attributes.map((attribute) => [attribute.key, attribute]))

    const result = Object.values(UserAttributeKey).map(
      (key) => byKey.get(key) ?? { key, value: USER_ATTRIBUTE_DEFAULTS[key], updatedAt: null },
    )

    return userAttributeSchema.array().parse(result)
  }

  async findById(id: number) {
    const user = await this.userRepo.findById({ id })
    return userProfileSchema.nullable().parse(user)
  }

  async findForLogin(identifier: { username: string } | { email: string }) {
    if ('email' in identifier) {
      return await this.findByEmail(identifier.email)
    }

    const { username } = identifier
    const user = await this.userRepo.findByUsername({ username })
    return userProfileSchema.nullable().parse(user)
  }

  async findByEmail(email: string) {
    const user = await this.userRepo.findByEmail({ email })

    if (user) {
      return userProfileSchema.parse(user)
    }

    const pending = await this.userAttributeRepo.findUniqueByKeyAndValue({
      key: UserAttributeKey.not_comfirmed_email,
      value: email,
    })

    if (!pending) {
      return null
    }

    const profile = await this.userRepo.findById({ id: pending.userId })
    return profile?.email === null ? userProfileSchema.parse(profile) : null
  }
}
