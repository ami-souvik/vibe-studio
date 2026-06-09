import { NextRequest, NextResponse } from "next/server";
import {
  CognitoIdentityProviderClient,
  ConfirmForgotPasswordCommand,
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
  const { username, code, newPassword } = await req.json();

  if (!username || !code || !newPassword) {
    return NextResponse.json(
      { error: "Username, code, and new password are required" },
      { status: 400 }
    );
  }

  try {
    await client.send(
      new ConfirmForgotPasswordCommand({
        ClientId: process.env.COGNITO_CLIENT_ID!,
        Username: username,
        ConfirmationCode: code,
        Password: newPassword,
        SecretHash: secretHash(username),
      })
    );

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const error = err as { name?: string; message?: string };
    if (error.name === "CodeMismatchException") {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
    }
    if (error.name === "ExpiredCodeException") {
      return NextResponse.json(
        { error: "Verification code has expired. Please request a new one." },
        { status: 400 }
      );
    }
    if (error.name === "InvalidPasswordException") {
      return NextResponse.json(
        { error: error.message || "Password does not meet requirements" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error.message || "Failed to reset password" },
      { status: 500 }
    );
  }
}
