import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || "atelier-ryv-bucket";

/**
 * Uploads a file directly to S3 from the server.
 */
export async function uploadFileToS3(
  file: Buffer | Uint8Array | Blob | string,
  filename: string,
  contentType: string
) {
  console.log("Starting S3 upload for:", filename, "type:", contentType);
  console.log("Bucket name:", BUCKET_NAME);

  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    console.error("AWS credentials missing in environment!");
    throw new Error("AWS_CREDENTIALS_MISSING");
  }

  const uniqueId = Math.random().toString(36).substring(2, 15);
  const key = `uploads/${Date.now()}-${uniqueId}-${filename.replace(/[^a-zA-Z0-9.\-_]/g, "")}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: file as Buffer | Uint8Array | Blob | string,
    ContentType: contentType,
  });

  try {
    await s3Client.send(command);
    console.log("S3 upload successful, key:", key);
    return { key, bucket: BUCKET_NAME };
  } catch (error: unknown) {
    console.error("Full S3 error details:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`S3_UPLOAD_FAILED: ${message}`);
  }
}

/**
 * Generates a presigned URL for client-side uploads.
 * Use signableHeaders to avoid signature mismatch from browser-added headers.
 */
export async function getS3UploadUrl(filename: string, contentType: string) {
  const uniqueId = Math.random().toString(36).substring(2, 15);
  const key = `uploads/${Date.now()}-${uniqueId}-${filename.replace(/[^a-zA-Z0-9.\-_]/g, "")}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(s3Client, command, {
    expiresIn: 3600,
    signableHeaders: new Set(["host", "content-type"]),
  });

  return { url, key };
}

/**
 * Generates a presigned URL for downloading/viewing a file.
 */
export async function getS3DownloadUrl(key: string) {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  try {
    return await getSignedUrl(s3Client, command, { expiresIn: 3600 });
  } catch (error) {
    console.error("Error generating download URL:", error);
    throw new Error("S3_DOWNLOAD_URL_FAILED");
  }
}
