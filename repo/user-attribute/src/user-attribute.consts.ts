import { EnumUserAttributeKey } from '@ft/prisma'

export { EnumUserAttributeKey as UserAttributeKey }

export const USER_ATTRIBUTE_DEFAULTS = Object.freeze({
  [EnumUserAttributeKey.is_email_confirmed]: false,
  [EnumUserAttributeKey.agree_to_proc_personal_data]: false,
  [EnumUserAttributeKey.agree_to_receive_promo]: false,
} satisfies Record<EnumUserAttributeKey, boolean>)
