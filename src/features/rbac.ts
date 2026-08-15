/**
 * Role-Based Access Control (RBAC) feature.
 * Provides permission checking for UX purposes only.
 * Backend remains the authorization boundary and must independently validate all mutations.
 */

import type { User, Permission } from '../types';

/**
 * Define role-based permissions.
 * This is a simple demo model; production would likely fetch from backend.
 */
const rolePermissions: Record<string, Permission[]> = {
  viewer: [
    { action: 'view', resource: 'records' },
    { action: 'view', resource: 'documents' },
    { action: 'comment', resource: 'documents' },
  ],
  editor: [
    { action: 'view', resource: 'records' },
    { action: 'edit', resource: 'records' },
    { action: 'view', resource: 'documents' },
    { action: 'edit', resource: 'documents' },
    { action: 'annotate', resource: 'documents' },
    { action: 'comment', resource: 'documents' },
  ],
  admin: [
    { action: 'view', resource: 'records' },
    { action: 'edit', resource: 'records' },
    { action: 'delete', resource: 'records' },
    { action: 'assign', resource: 'records' },
    { action: 'view', resource: 'documents' },
    { action: 'edit', resource: 'documents' },
    { action: 'delete', resource: 'documents' },
    { action: 'annotate', resource: 'documents' },
    { action: 'comment', resource: 'documents' },
  ],
};

/**
 * Check if a user has a specific permission.
 * This is UX-only; backend must independently validate authorization on every mutation.
 */
export function hasPermission(
  user: User | null,
  action: Permission['action'],
  resource: Permission['resource']
): boolean {
  if (!user) return false;

  const permissions = rolePermissions[user.role] || [];
  return permissions.some(p => p.action === action && p.resource === resource);
}

/**
 * Get all permissions for a user's role.
 */
export function getUserPermissions(user: User | null): Permission[] {
  if (!user) return [];
  return rolePermissions[user.role] || [];
}

/**
 * Hook: Check if current user can perform an action.
 * Returns false if user is not authenticated.
 */
export function useCanPerform(user: User | null, action: Permission['action'], resource: Permission['resource']): boolean {
  return hasPermission(user, action, resource);
}
