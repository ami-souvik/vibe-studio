import { NextRequest, NextResponse } from "next/server";
import { uploadFileToS3, getS3UploadUrl, getS3DownloadUrl } from "@/lib/s3";

export async function POST(req: NextRequest) {
  try {
    const contentTypeHeader = req.headers.get("content-type") || "";
    console.log("POST /api/upload - Content-Type:", contentTypeHeader);

    if (contentTypeHeader.includes("multipart/form-data")) {
      console.log("Processing multipart/form-data upload...");
      const formData = await req.formData();
      const file = formData.get("file") as File;

      if (!file) {
        console.error("No file found in FormData");
        return NextResponse.json({ error: "Missing file" }, { status: 400 });
      }

      console.log("File received:", file.name, "size:", file.size);
      const buffer = Buffer.from(await file.arrayBuffer());
      const { key } = await uploadFileToS3(buffer, file.name, file.type);

      console.log("Upload completed, key:", key);
      return NextResponse.json({ key, filename: file.name });
    } else {
      console.log("Fallback: Processing JSON request for presigned URL...");
      const { filename, contentType: fileType } = await req.json();
      const { url, key } = await getS3UploadUrl(filename, fileType);

      return NextResponse.json({ url, key });
    }
  } catch (error: unknown) {
    console.error("Error in upload POST route:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: `Upload failed: ${message}` }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const urlParams = new URL(req.url);
    const key = urlParams.searchParams.get("key");

    if (!key) {
      return NextResponse.json({ error: "Missing key" }, { status: 400 });
    }

    const url = await getS3DownloadUrl(key);
    return NextResponse.json({ url });
  } catch (error) {
    console.error("Error generating download url:", error);
    return NextResponse.json({ error: "Failed to generate download url" }, { status: 500 });
  }
}
