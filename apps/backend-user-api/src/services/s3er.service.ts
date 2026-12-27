import lib, { type S3erConfig } from '@ft/lib'

type S3er = ReturnType<typeof lib.s3er.createS3er>

export function readBucketConfig(prefix: 'S3_PUBLIC' | 'S3_PRIVATE') {
  const forcePathStyle = lib.env.required(`${prefix}_FORCE_PATH_STYLE`)

  if (forcePathStyle !== 'true' && forcePathStyle !== 'false') {
    throw new Error(`Invalid ${prefix}_FORCE_PATH_STYLE`)
  }

  return {
    endpoint: lib.env.required(`${prefix}_ENDPOINT`),
    region: lib.env.required(`${prefix}_REGION`),
    accessKeyId: lib.env.required(`${prefix}_ACCESS_KEY_ID`),
    secretAccessKey: lib.env.required(`${prefix}_SECRET_ACCESS_KEY`),
    forcePathStyle: forcePathStyle === 'true',
    bucket: lib.env.required(`${prefix}_BUCKET`),
  }
}

export abstract class S3erService {
  private client?: S3er

  protected abstract getConfig(): S3erConfig

  private get bucket(): S3er {
    this.client ??= lib.s3er.createS3er(this.getConfig())

    return this.client
  }

  async upload({ key, body, contentType }: Parameters<S3er['upload']>[0]) {
    await this.bucket.upload({ key, body, contentType })
  }

  async download({ key }: { key: string }) {
    return await this.bucket.download({ key })
  }

  async delete({ key }: { key: string }) {
    await this.bucket.delete({ key })
  }

  async getUrl({ key }: { key: string }) {
    return await this.bucket.getUrl({ key })
  }
}
