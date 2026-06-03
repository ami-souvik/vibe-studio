/**
 * Server Component — pre-fetches the current user's projects from DynamoDB,
 * eliminating the loading state on initial render. The ProjectsClient component
 * handles all interactivity (search, dialogs, delete).
 */
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { deriveOrgId } from "@/lib/auth/tenant";
import { ProjectsClient } from "@/components/projects/projects-client";
import { Project } from "@/types";

export default async function ProjectsPage() {
  let initialProjects: Project[] = [];

  try {
    const session = await getServerSession(authOptions);
    if (session) {
      const orgId = deriveOrgId(session);
      const userId = session.user.id;

      const response = await db.send(
        new QueryCommand({
          TableName: DYNAMO_TABLE_NAME,
          IndexName: "GSI2",
          KeyConditionExpression: "GSI2PK = :pk AND begins_with(GSI2SK, :sk)",
          FilterExpression: "orgId = :orgId",
          ExpressionAttributeValues: {
            ":pk": `USER#${userId}`,
            ":sk": "PROJECT#",
            ":orgId": orgId,
          },
        })
      );
      initialProjects = (response.Items || []) as Project[];
    }
  } catch {
    // Fall through — client will render empty state
  }

  return <ProjectsClient initialProjects={initialProjects} />;
}
