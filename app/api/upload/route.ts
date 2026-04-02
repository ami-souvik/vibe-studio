import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function getS3Client() {
  return new S3Client({
    region: process.env.AWS_REGION || "us-east-1",
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
    },
  });
}

function getBucketName() {
  return process.env.AWS_S3_BUCKET_NAME || "vibe-studio-bucket";
}

export async function POST(req: NextRequest) {
  try {
    const s3 = getS3Client();
    const BUCKET_NAME = getBucketName();

    const { filename, contentType } = await req.json();

    // Generate a unique key
    const uniqueId = Math.random().toString(36).substring(2, 15);
    const key = `uploads/${Date.now()}-${uniqueId}-${filename.replace(/[^a-zA-Z0-9.\-_]/g, "")}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });

    return NextResponse.json({ url, key });
  } catch (error) {
    console.error("Error generating presigned upload url:", error);
    return NextResponse.json({ error: "Failed to generate presigned upload url" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const s3 = getS3Client();
    const BUCKET_NAME = getBucketName();

    const urlParams = new URL(req.url);
    const key = urlParams.searchParams.get("key");

    if (!key) {
      return NextResponse.json({ error: "Missing key" }, { status: 400 });
    }

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });

    return NextResponse.json({ url });
  } catch (error) {
    console.error("Error generating presigned download url:", error);
    return NextResponse.json(
      { error: "Failed to generate presigned download url" },
      { status: 500 }
    );
  }
}
