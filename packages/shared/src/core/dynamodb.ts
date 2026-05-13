import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

let _db: DynamoDBDocumentClient | null = null;

export const getDB = () => {
  if (!_db) {
    const region = process.env.AWS_REGION || "ap-south-1";
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const isLambda = !!process.env.AWS_LAMBDA_FUNCTION_NAME;

    let client;
    if (isLambda) {
      client = new DynamoDBClient({ region });
    } else if (accessKeyId && secretAccessKey) {
      client = new DynamoDBClient({
        region,
        credentials: { accessKeyId, secretAccessKey },
      });
    } else {
      client = new DynamoDBClient({ region });
    }
    _db = DynamoDBDocumentClient.from(client);
  }
  return _db;
};

export const db = new Proxy({} as DynamoDBDocumentClient, {
  get: (target, prop, receiver) => {
    return Reflect.get(getDB(), prop, receiver);
  },
});

// Support both naming conventions
export const TABLE_NAME =
  process.env.DYNAMODB_TABLE_NAME || process.env.TABLE_NAME || "agent-tree-dev";
console.log(`[DynamoDB] Targeting Table: ${TABLE_NAME}`);

export const TABLES = {
  USERS: TABLE_NAME,
  AGENTS: TABLE_NAME,
  KNOWLEDGE: TABLE_NAME,
  CHATS: TABLE_NAME,
};
