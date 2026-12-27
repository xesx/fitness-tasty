import { Injectable } from '@nestjs/common'

import lib, { type S3erConfig } from '@ft/lib'

import { readBucketConfig, S3erService } from './s3er.service'

@Injectable()
export class PrivateS3erService extends S3erService {
  protected getConfig(): S3erConfig {
    return {
      ...readBucketConfig('S3_PRIVATE'),
      access: 'private',
      expiresIn: Number(lib.env.required('S3_PRIVATE_EXPIRES_IN')),
    }
  }
}
