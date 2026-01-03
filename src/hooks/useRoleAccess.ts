import { useAuth } from '../contexts/AuthContext';

export type Role = 'USER' | 'MODERATOR' | 'ADMIN';

export interface Permission {
  resource: string;
  action: string;
}

// Define role hierarchy and permissions
const ROLE_HIERARCHY: Record<Role, number> = {
  USER: 1,
  MODERATOR: 2,
  ADMIN: 3,
};

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  USER: [
    { resource: 'profile', action: 'read' },
    { resource: 'profile', action: 'update' },
    { resource: 'settings', action: 'read' },
    { resource: 'settings', action: 'update' },
  ],
  MODERATOR: [
    { resource: 'profile', action: 'read' },
    { resource: 'profile', action: 'update' },
    { resource: 'settings', action: 'read' },
    { resource: 'settings', action: 'update' },
    { resource: 'users', action: 'read' },
    { resource: 'content', action: 'moderate' },
  ],
  ADMIN: [
    { resource: '*', action: '*' }, // Admin has all permissions
  ],
};

export function useRoleAccess() {
  const { user, isAuthenticated } = useAuth();

  const hasRole = (requiredRole: Role): boolean => {
    if (!isAuthenticated || !user) return false;
    
    const userRoleLevel = ROLE_HIERARCHY[user.role as Role] || 0;
    const requiredRoleLevel = ROLE_HIERARCHY[requiredRole] || 0;
    
    return userRoleLevel >= requiredRoleLevel;
  };

  const hasPermission = (resource: string, action: string): boolean => {
    if (!isAuthenticated || !user) return false;
    
    const userRole = user.role as Role;
    const permissions = ROLE_PERMISSIONS[userRole] || [];
    
    // Check for wildcard permissions (admin)
    if (permissions.some(p => p.resource === '*' && p.action === '*')) {
      return true;
    }
    
    // Check for specific resource wildcard
    if (permissions.some(p => p.resource === resource && p.action === '*')) {
      return true;
    }
    
    // Check for specific permission
    return permissions.some(p => p.resource === resource && p.action === action);
  };

  const canAccess = (requiredRoles: Role[]): boolean => {
    if (!isAuthenticated || !user) return false;
    
    return requiredRoles.some(role => hasRole(role));
  };

  const getUserRole = (): Role | null => {
    return user?.role as Role || null;
  };

  const isAdmin = (): boolean => {
    return hasRole('ADMIN');
  };

  const isModerator = (): boolean => {
    return hasRole('MODERATOR');
  };

  const isUser = (): boolean => {
    return hasRole('USER');
  };

  return {
    hasRole,
    hasPermission,
    canAccess,
    getUserRole,
    isAdmin,
    isModerator,
    isUser,
    userRole: user?.role as Role,
  };
}