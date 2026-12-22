import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

const BUCKET = "applicant-photos" // declared in neon.ts

function env(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set`)
  return value
}

function client() {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3 || undefined
  return new S3Client({
    region: env("AWS_REGION"),
    endpoint,
    forcePathStyle: Boolean(endpoint),
    credentials: { accessKeyId: env("AWS_ACCESS_KEY_ID"), secretAccessKey: env("AWS_SECRET_ACCESS_KEY") },
  })
}

export async function putPhoto(key: string, body: Uint8Array) {
  await client().send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: "image/webp" }))
}

export async function deletePhoto(key: string) {
  await client().send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }))
}

/** Temporary link, so the bucket itself stays private. */
export async function photoUrl(key: string, seconds = 600) {
  return getSignedUrl(client(), new GetObjectCommand({ Bucket: BUCKET, Key: key }), { expiresIn: seconds })
}
