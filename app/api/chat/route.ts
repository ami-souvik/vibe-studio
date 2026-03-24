import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { content } = await req.json();
    const userId = session.user.email; // Using email as identifier
    const now = new Date().toISOString();

    // 1. Save User Message
    const userMessageId = crypto.randomUUID();
    const userMessage = {
      PK: `USER#${userId}`,
      SK: `MESSAGE#${now}#${userMessageId}`,
      GSI1PK: `CHAT`,
      GSI1SK: now,
      id: userMessageId,
      userId,
      role: "user",
      content,
      timestamp: now,
    };

    await db.send(new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: userMessage,
    }));

    // 2. Call OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are the Atelier Assistant, an AI interior design project manager for Reflect Your Vibe (RYV). Help the user with site visits, leads, and architecture." },
        { role: "user", content }
      ],
    });

    const assistantContent = completion.choices[0].message.content || "I'm sorry, I couldn't generate a response.";
    const assistantNow = new Date().toISOString();
    const assistantMessageId = crypto.randomUUID();

    // 3. Save Assistant Message
    const assistantMessage = {
      PK: `USER#${userId}`,
      SK: `MESSAGE#${assistantNow}#${assistantMessageId}`,
      GSI1PK: `CHAT`,
      GSI1SK: assistantNow,
      id: assistantMessageId,
      userId,
      role: "assistant",
      content: assistantContent,
      timestamp: assistantNow,
    };

    await db.send(new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: assistantMessage,
    }));

    return Response.json(assistantMessage);
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return new Response("Unauthorized", { status: 401 });
    }

    const userId = session.user.email;
    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: {
        ":pk": `USER#${userId}`,
        ":sk": "MESSAGE#",
      },
      ScanIndexForward: true, // Chronological
    });

    const response = await db.send(command);
    
    // Sort and limit if necessary - for now simple list
    const messages = response.Items?.map(item => ({
        id: item.id,
        role: item.role,
        content: item.content,
        timestamp: new Date(item.timestamp),
    })) || [];

    return Response.json(messages);
  } catch (error) {
    console.error("Chat GET error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
