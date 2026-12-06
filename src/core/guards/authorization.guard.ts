import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RequiresKey } from '../decorators/requires.decorator';
import { Permission } from '../../features/auth/entities/permission.entity';
import { Cache } from '@nestjs/cache-manager';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private cache: Cache,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndMerge(RequiresKey, [context.getHandler(), context.getClass()]);
    if (requiredPermissions.length === 0) {
      return true;
    }

    const http = context.switchToHttp();
    const request = http.getRequest();

    if (!request.user) {
      return false;
    }

    let permissions = await this.cache.get<Set<string>>(`permissions:${request.user.id}`);

    if (!permissions) {
      const userPermissions = await Permission.find({
        where: { roles: { role: { users: { userId: request.user.id } } } },
      });

      permissions = new Set(userPermissions.map((x) => `${x.resource}:${x.action}`));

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
