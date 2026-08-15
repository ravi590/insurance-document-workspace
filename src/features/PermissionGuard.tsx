/**
 * PermissionGuard component - conditionally renders content based on user permissions.
 * Important: This is a UX control only. The backend must enforce authorization.
 * The backend is the actual security boundary.
 */

import { type ReactNode } from 'react';
import type { User, Permission } from '../types';
import { useCanPerform } from './rbac';

interface PermissionGuardProps {
  user: User | null;
  action: Permission['action'];
  resource: Permission['resource'];
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Render children if user has permission, else render fallback (or nothing)
 * Why: Hides unavailable actions in UI, improving UX.
 * The backend independently validates authorization on every mutation.
 */
export function PermissionGuard({
  user,
  action,
  resource,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const hasPermission = useCanPerform(user, action, resource);

  if (!hasPermission) {
    return fallback;
  }

  return <>{children}</>;
}

/**
 * Hook: Check if user can perform an action
 * Returns false if user is not authenticated
 */
export function useHasPermission(
  user: User | null,
  action: Permission['action'],
  resource: Permission['resource']
): boolean {
  return useCanPerform(user, action, resource);
}
