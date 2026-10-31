import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins";
import { Pool } from "pg";

const connectionString =
  process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

export const auth = betterAuth({
  database: new Pool({
    connectionString,
    ssl:
      process.env.NODE_ENV === "production" || connectionString.includes("supabase.co")
        ? { rejectUnauthorized: false }
        : undefined,
  }),
  plugins: [username()],
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "OPERATIONS",
      },
      org_id: {
        type: "string",
        required: false,
      },
      org_name: {
        type: "string",
        required: false,
      },
    },
  },
  session: {
    expiresIn: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
});

export type Session = typeof auth.$Infer.Session;
