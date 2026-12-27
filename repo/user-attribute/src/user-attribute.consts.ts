import { EnumUserAttributeKey } from '@ft/prisma'

export { EnumUserAttributeKey as UserAttributeKey }

export const USER_ATTRIBUTE_DEFAULTS = Object.freeze({
  [EnumUserAttributeKey.not_comfirmed_email]: null,
  [EnumUserAttributeKey.agree_to_proc_personal_data]: false,
  [EnumUserAttributeKey.agree_to_receive_promo]: false,
} satisfies Record<EnumUserAttributeKey, boolean | null>)
