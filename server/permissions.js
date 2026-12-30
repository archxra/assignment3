export const ROLE_PERMISSIONS = {
  admin: ['children:read-all', 'notes:write', 'analytics:read', 'users:manage'],
  manager: ['children:read-all', 'notes:write', 'analytics:read'],
  user: ['children:read-own'],
}

export const hasPermission = (user, permission) => ROLE_PERMISSIONS[user.role].includes(permission)

export const canReadChild = (user, childId) =>
  hasPermission(user, 'children:read-all') ||
  (hasPermission(user, 'children:read-own') && user.childIds.includes(childId))
