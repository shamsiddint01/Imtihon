import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RequiresKey } from '../decorators/requires.decorator';
import { Permission } from '../../features/auth/entities/permission.entity';
import { UserPermission } from '../../features/auth/entities/user-permission.entity';
import { Cache } from '@nestjs/cache-manager';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private cache: Cache,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndMerge(RequiresKey, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (requiredPermissions.length === 0) {
      return true;
    }

    const http = context.switchToHttp();
    const request = http.getRequest();

    if (!request.user) {
      return false;
    }

    let permissions = await this.cache.get<Set<string>>(
      `permissions:${request.user.id}`,
    );

    if (!permissions) {
      const rolePermissions = await Permission.find({
        where: { roles: { role: { users: { userId: request.user.id } } } },
      });

      permissions = new Set(
        rolePermissions.map((x) => `${x.resource}:${x.action}`),
      );
      const userOverrides = await UserPermission.find({
        where: { userId: request.user.id },
        relations: { permission: true },
      });
      for (const override of userOverrides) {
        const key = `${override.permission.resource}:${override.permission.action}`;
        if (override.isAllowed) {
          permissions.add(key);
        } else {
          permissions.delete(key);
        }
      }

      await this.cache.set(`permissions:${request.user.id}`, permissions);
    }

    for (let requirement of requiredPermissions) {
      if (!permissions.has(requirement)) {
        return false;
      }
    }

    return true;
  }
}
