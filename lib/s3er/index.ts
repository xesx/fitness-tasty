import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export type S3erConfig = {
  endpoint?: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  forcePathStyle?: boolean
  bucket: string
} & ({ access: 'public'; publicBaseUrl: string } | { access: 'private'; expiresIn?: number })

type UploadParams = { key: string; body: Uint8Array | string; contentType?: string }

export function createS3er(config: S3erConfig) {
  const { endpoint, region, accessKeyId, secretAccessKey, forcePathStyle, bucket } = config
  const { expiresIn = 900 } = config.access === 'private' ? config : {}

  if (!Number.isInteger(expiresIn) || expiresIn < 1 || expiresIn > 604800) {
    throw new Error('Invalid signed URL lifetime')
  }

  const client = new S3Client({
    endpoint,
    region,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle,
  })

  return {
    async upload({ key, body, contentType }: UploadParams) {
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      })

      await client.send(command)
    },

    async download({ key }: { key: string }) {
      const { Body } = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }))

      if (!Body) {
        throw new Error('Missing S3 object body')
      }

      return await Body.transformToByteArray()
    },

    async delete({ key }: { key: string }) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
    },

    async getUrl({ key }: { key: string }) {
      if (config.access === 'public') {
        const baseUrl = config.publicBaseUrl.replace(/\/+$/, '')
        const path = key.split('/').map(encodeURIComponent).join('/')

        return `${baseUrl}/${path}`
      }

      const command = new GetObjectCommand({ Bucket: bucket, Key: key })

      return await getSignedUrl(client, command, { expiresIn })
    },
  }
}
