export const ROLES = {
  president: 'president',
  vicePresident: 'vice_president',
  adminManager: 'admin_manager',
  itManager: 'it_manager',
  employee: 'employee',
} as const

export type Role =
  | typeof ROLES.president
  | typeof ROLES.vicePresident
  | typeof ROLES.adminManager
  | typeof ROLES.itManager
  | typeof ROLES.employee

export const ALL_ROLES: readonly Role[] = [
  ROLES.president,
  ROLES.vicePresident,
  ROLES.adminManager,
  ROLES.itManager,
  ROLES.employee,
]

export const ADMIN_ROLES: readonly Role[] = [
  ROLES.adminManager,
  ROLES.itManager,
]

export const PROJECTS_ALLOWED_ROLES: readonly Role[] = [
  ROLES.president,
  ROLES.vicePresident,
  ROLES.adminManager,
  ROLES.itManager,
]

export const MANAGEABLE_ROLES: readonly Role[] = [...ALL_ROLES]

export function isKnownRole(role: string | null | undefined): role is Role {
  return typeof role === 'string' && ALL_ROLES.some((knownRole) => knownRole === role)
}

export function hasAnyRole(
  role: string | null | undefined,
  allowedRoles: readonly Role[],
): role is Role {
  return typeof role === 'string' && allowedRoles.some((allowedRole) => allowedRole === role)
}
