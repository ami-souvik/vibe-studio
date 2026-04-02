import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, GetCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { INITIAL_PRICE_LIST } from "@/lib/prices";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode"); // "latest" or "history"

    if (mode === "history") {
      const command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
        ExpressionAttributeValues: {
          ":pk": "PRICEMASTER",
          ":sk": "VERSION#",
        },
        ScanIndexForward: false, // newest first
        Limit: 10,
      });
      const response = await db.send(command);
      return Response.json(response.Items || []);
    }

    const command = new GetCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: "PRICEMASTER",
        SK: "LATEST",
      },
    });

    const response = await db.send(command);
    if (!response.Item) {
      return Response.json(INITIAL_PRICE_LIST);
    }

    return Response.json(response.Item.data || INITIAL_PRICE_LIST);
  } catch (error) {
    console.error("GET Prices error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const data = await req.json();
    const now = new Date().toISOString();

    // 1. Get current LATEST to archive it
    const getCommand = new GetCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: { PK: "PRICEMASTER", SK: "LATEST" },
    });
    const current = await db.send(getCommand);

    if (current.Item) {
      // Archive current version
      const archiveCommand = new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: {
          PK: "PRICEMASTER",
          SK: `VERSION#${current.Item.updatedAt || now}`,
          data: current.Item.data,
          updatedBy: session.user.email,
          updatedAt: current.Item.updatedAt || now,
        },
      });
      await db.send(archiveCommand);
    }

    // 2. Update LATEST
    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: {
        PK: "PRICEMASTER",
        SK: "LATEST",
        data,
        updatedBy: session.user.email,
        updatedAt: now,
      },
    });

    await db.send(command);
    return Response.json({ success: true, data });
  } catch (error) {
    console.error("POST Prices error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const sk = searchParams.get("sk");

    if (!sk || !sk.startsWith("VERSION#")) {
      return new Response("Invalid version identifier", { status: 400 });
    }

    const { DeleteCommand } = await import("@aws-sdk/lib-dynamodb");
    const command = new DeleteCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: "PRICEMASTER",
        SK: sk,
      },
    });

    await db.send(command);
    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE Price Version error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { sk, name } = await req.json();

    if (!sk || !sk.startsWith("VERSION#")) {
      return new Response("Invalid version identifier", { status: 400 });
    }

    const { UpdateCommand } = await import("@aws-sdk/lib-dynamodb");
    const command = new UpdateCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: { PK: "PRICEMASTER", SK: sk },
      UpdateExpression: "SET versionName = :name",
      ExpressionAttributeValues: { ":name": name },
    });

    await db.send(command);
    return Response.json({ success: true });
  } catch (error) {
    console.error("PUT Price Version error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
