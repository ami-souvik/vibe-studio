/* eslint-disable @typescript-eslint/no-require-imports */
const { DynamoDBClient, UpdateTableCommand } = require("@aws-sdk/client-dynamodb");
const dotenv = require("dotenv");

dotenv.config({ path: ".env.local" });

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const TableName = process.env.DYNAMODB_TABLE_NAME || "VibeStudioCore";

async function run() {
  try {
    const params = {
      TableName,
      AttributeDefinitions: [
        { AttributeName: "GSI1PK", AttributeType: "S" },
        { AttributeName: "GSI1SK", AttributeType: "S" },
        { AttributeName: "GSI2PK", AttributeType: "S" },
        { AttributeName: "GSI2SK", AttributeType: "S" },
      ],
      GlobalSecondaryIndexUpdates: [
        {
          Create: {
            IndexName: "GSI1",
            KeySchema: [
              { AttributeName: "GSI1PK", KeyType: "HASH" },
              { AttributeName: "GSI1SK", KeyType: "RANGE" },
            ],
            Projection: { ProjectionType: "ALL" },
            ProvisionedThroughput: {
              ReadCapacityUnits: 1,
              WriteCapacityUnits: 1,
            },
          },
        },
        {
          Create: {
            IndexName: "GSI2",
            KeySchema: [
              { AttributeName: "GSI2PK", KeyType: "HASH" },
              { AttributeName: "GSI2SK", KeyType: "RANGE" },
            ],
            Projection: { ProjectionType: "ALL" },
            ProvisionedThroughput: {
              ReadCapacityUnits: 1,
              WriteCapacityUnits: 1,
            },
          },
        },
      ],
    };

    console.log("Adding GSIs to table:", TableName);
    const command = new UpdateTableCommand(params);
    const response = await client.send(command);
    console.log("Success! GSIs are creating. This might take a few minutes.", response);
  } catch (err) {
    console.error("Error creating GSIs:", err);
  }
}

run();
