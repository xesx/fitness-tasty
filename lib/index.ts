import * as env from './env/index.js'
import * as mailer from './mailer/index.js'
import * as templater from './templater/index.js'

export type { Mail, MailerConfig } from './mailer/index.js'

export default { env, mailer, templater }
