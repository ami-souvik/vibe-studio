import { S3Client } from "@aws-sdk/client-s3";

let _s3: S3Client | null = null;

export const getS3 = () => {
  if (!_s3) {
    _s3 = new S3Client({
      region: process.env.AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
      },
    });
  }
  return _s3;
};

export const s3Client = new Proxy({} as S3Client, {
  get: (target, prop, receiver) => {
    return Reflect.get(getS3(), prop, receiver);
  },
});

export const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || "";
// NOTE: BUCKET_NAME is evaluated at import time.
// If your app loads env vars asynchronously (e.g. from Secrets Manager),
// use process.env.AWS_S3_BUCKET_NAME directly in your functions.
