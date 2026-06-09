import { NextRequest, NextResponse } from "next/server";
import {
  CognitoIdentityProviderClient,
  ForgotPasswordCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import crypto from "crypto";

const client = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });

function secretHash(username: string) {
  const clientId = process.env.COGNITO_CLIENT_ID!;
  const clientSecret = process.env.COGNITO_CLIENT_SECRET!;
  return crypto
    .createHmac("sha256", clientSecret)
    .update(username + clientId)
    .digest("base64");
}

export async function POST(req: NextRequest) {
  const { username } = await req.json();

  if (!username) {
    return NextResponse.json({ error: "Username is required" }, { status: 400 });
  }

  try {
    await client.send(
      new ForgotPasswordCommand({
        ClientId: process.env.COGNITO_CLIENT_ID!,
        Username: username,
        SecretHash: secretHash(username),
      })
    );

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const error = err as { name?: string; message?: string };
    if (error.name === "UserNotFoundException") {
      // Don't reveal whether user exists
      return NextResponse.json({ success: true });
    }
    return NextResponse.json(
      { error: error.message || "Failed to send reset code" },
      { status: 500 }
    );
  }
}
