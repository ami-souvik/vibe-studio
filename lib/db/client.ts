import { supabase } from "./supabase";

export { supabase };
export const db = supabase;
export const DYNAMO_TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || "VibeStudioCore";
