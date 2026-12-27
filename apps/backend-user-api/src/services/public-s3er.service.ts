import { Injectable } from '@nestjs/common'

import lib, { type S3erConfig } from '@ft/lib'

import { readBucketConfig, S3erService } from './s3er.service'

@Injectable()
export class PublicS3erService extends S3erService {
  protected getConfig(): S3erConfig {
    return {
      ...readBucketConfig('S3_PUBLIC'),
      access: 'public',
      publicBaseUrl: lib.env.required('S3_PUBLIC_BASE_URL'),
    }
  }
}
