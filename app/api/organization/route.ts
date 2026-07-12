import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import { z } from "zod";

const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color (e.g. #7C6AF7)")
  .optional()
  .default("#F05722");

const orgConfigSchema = z.object({
  accentColor: hexColor,
  companyName: z.string().min(1, "Company name is required"),
  companyTagline: z.string().optional().default(""),
  companyAddress: z.string().optional().default(""),
  companyPhone: z.string().optional().default(""),
  companyEmail: z.string().email().optional().or(z.literal("")).default(""),
  companyLogoUrl: z.string().url().optional().or(z.literal("")).default(""),
  headerText: z.string().optional().default(""),
  footerText: z.string().optional().default(""),
  termsConditions: z.string().optional().default(""),
  agreementText: z.string().optional().default(""),
  paymentMilestones: z
    .array(
      z.object({
        label: z.string().min(1),
        percentage: z.number().min(0).max(100),
      })
    )
    .optional()
    .default([
      { label: "Booking", percentage: 10 },
      { label: "Design Sign-off", percentage: 30 },
      { label: "Material Arrival", percentage: 40 },
      { label: "Completion", percentage: 20 },
    ]),
  masterMaterialDetails: z
    .array(
      z.object({
        id: z.string(),
        material: z.string(),
        quality: z.string(),
        company: z.string(),
      })
    )
    .optional()
    .default([]),
  masterWarrantyDetails: z
    .array(
      z.object({
        id: z.string(),
        material: z.string(),
        warrantyPeriod: z.string(),
        condition: z.string(),
      })
    )
    .optional()
    .default([]),
});

export type OrgConfig = z.infer<typeof orgConfigSchema>;

export async function GET() {
  try {
    const { orgId } = await getSessionWithOrg();

    const response = await db.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `ORG_CONFIG#${orgId}`, SK: "CONFIG" },
      })
    );

    if (!response.Item) {
      // Return sensible defaults for new orgs
      return Response.json({
        accentColor: "#F05722",
        companyName: "",
        companyTagline: "",
        companyAddress: "",
        companyPhone: "",
        companyEmail: "",
        companyLogoUrl: "",
        headerText: "",
        footerText: "",
        termsConditions:
          "Payment terms: 10% booking, 30% design sign-off, 40% on material arrival, 20% on completion.",
        agreementText: "",
        paymentMilestones: [
          { label: "Booking", percentage: 10 },
          { label: "Design Sign-off", percentage: 30 },
          { label: "Material Arrival", percentage: 40 },
          { label: "Completion", percentage: 20 },
        ],
        masterMaterialDetails: [],
        masterWarrantyDetails: [],
      });
    }

    // Strip DynamoDB internal keys before returning
    const { PK, SK, orgId: _orgId, updatedAt: _u, ...config } = response.Item;
    void PK;
    void SK;
    void _orgId;
    void _u;
    return Response.json(config);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Org Config error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const body = await req.json();
    const result = orgConfigSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const now = new Date().toISOString();

    await db.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: {
          PK: `ORG_CONFIG#${orgId}`,
          SK: "CONFIG",
          orgId,
          ...result.data,
          updatedAt: now,
        },
      })
    );

    return Response.json({ ...result.data, updatedAt: now });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Org Config error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
