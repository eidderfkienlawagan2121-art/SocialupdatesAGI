import type { RoleName } from "@prisma/client";

export type Action =
  | "post:view" | "post:create" | "post:edit" | "post:delete" | "post:pin" | "post:approve"
  | "reaction:list"
  | "comment:view" | "comment:create" | "comment:delete"
  | "event:view" | "event:create" | "event:edit" | "event:delete"
  | "profile:view" | "notification:view" | "media:upload"
  | "dashboard:admin"
  | "user:manage" | "user:create_developer"
  | "system:manage"; // logs, settings, developer dashboard

export type Actor = { id: string; role: RoleName };
export type Resource = { ownerId?: string };

export const ROLE_LABEL: Record<RoleName, string> = {
  DEVELOPER: "Developer",
  ADMIN: "Admin",
  EMPLOYEE: "Employee",
};

const READ_ONLY: Action[] = ["post:view", "comment:view", "event:view", "profile:view", "notification:view"];

// Employee posts wait for approval (see post-access.ts).
const EMPLOYEE = new Set<Action>([...READ_ONLY, "post:create", "comment:create", "media:upload"]);

const ADMIN = new Set<Action>([
  ...READ_ONLY,
  "post:create", "post:pin", "post:approve",
  "comment:create", "comment:delete",
  "reaction:list",
  "event:create",
  "media:upload",
  "dashboard:admin",
]);

// Admins may edit/delete only content they own.
const OWNED_ONLY_FOR_ADMIN = new Set<Action>(["post:edit", "post:delete", "event:edit", "event:delete"]);

// The single source of truth for permissions. Every API route and page calls this on the server.
export function can(actor: Actor, action: Action, resource: Resource = {}): boolean {
  switch (actor.role) {
    case "DEVELOPER":
      return true;
    case "ADMIN":
      if (OWNED_ONLY_FOR_ADMIN.has(action)) return resource.ownerId === actor.id;
      return ADMIN.has(action);
    case "EMPLOYEE":
      // Employees may change only their own posts; an edit sends the post back for approval.
      if (action === "post:edit" || action === "post:delete" || action === "reaction:list") return resource.ownerId === actor.id;
      return EMPLOYEE.has(action);
    default:
      return false;
  }
}
