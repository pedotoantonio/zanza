import { SetMetadata } from '@nestjs/common';
import type { RoleType } from '@zanza/shared';

export const ROLES_KEY = 'roles';

/**
 * Decorator to specify required roles for an endpoint
 * Usage: @Roles('ADMIN', 'MODERATOR')
 */
export const Roles = (...roles: RoleType[]) => SetMetadata(ROLES_KEY, roles);
