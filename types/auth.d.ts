import "better-auth";

declare module "better-auth" {
  interface User {
    role?: string;
    org_id?: string;
    org_name?: string;
    username?: string | null;
    displayUsername?: string | null;
  }
}
