import type { Permission } from "@/types/auth.types";
import { useAuth } from "@/features/auth/useAuth";

interface PermissionGateProps {
  permission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Conditionally renders `children` only if the current user has `permission`.
 *
 * Usage:
 * ```tsx
 * <PermissionGate permission="DEVICE_CREATE">
 *   <AddDeviceButton />
 * </PermissionGate>
 * ```
 *
 * Optional `fallback` renders when permission is absent.
 *
 * Note: This is a UI convenience only. Backend remains the security authority.
 */
export function PermissionGate({
  permission,
  children,
  fallback = null,
}: PermissionGateProps) {
  const { hasPermission } = useAuth();

  if (!hasPermission(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
