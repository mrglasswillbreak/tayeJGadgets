export const ADMIN_ROLES = ["OWNER", "ADMIN", "EDITOR"] as const;

export function hasAdminRole(roles: string[] | undefined) {
  if (!roles) {
    return false;
  }

  return roles.some((role) => ADMIN_ROLES.includes(role as (typeof ADMIN_ROLES)[number]));
}
