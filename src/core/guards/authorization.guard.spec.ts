import { Cache } from '@nestjs/cache-manager';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission } from '../../features/auth/entities/permission.entity';
import { UserPermission } from '../../features/auth/entities/user-permission.entity';
import { AuthorizationGuard } from './authorization.guard';
import { RequiresKey } from '../decorators/requires.decorator';

describe('AuthorizationGuard', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('loads required permissions and caches them for the user', async () => {
    const request = { user: { id: 7 } };
    const context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({ getRequest: () => request }),
    } as ExecutionContext;
    const getAllAndMerge = jest.fn().mockReturnValue(['user:get-all']);
    const reflector = { getAllAndMerge } as Reflector;
    const cache = {
      get: jest.fn().mockResolvedValue(undefined),
      set: jest.fn().mockResolvedValue(undefined),
    } as Cache;
    const permission = Object.assign(new Permission(), {
      resource: 'user',
      action: 'get-all',
    });
    jest.spyOn(Permission, 'find').mockResolvedValue([permission]);
    jest.spyOn(UserPermission, 'find').mockResolvedValue([]);
    const guard = new AuthorizationGuard(reflector, cache);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(cache.set).toHaveBeenCalledWith(
      'permissions:7',
      new Set(['user:get-all']),
    );
    expect(getAllAndMerge).toHaveBeenCalledWith(RequiresKey, [
      context.getHandler(),
      context.getClass(),
    ]);
  });

  it('denies a permission absent from the cached permissions', async () => {
    const context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user: { id: 7 } }),
      }),
    } as ExecutionContext;
    const reflector = {
      getAllAndMerge: jest.fn().mockReturnValue(['user:delete']),
    } as Reflector;
    const permissionFind = jest.spyOn(Permission, 'find').mockResolvedValue([]);
    const cache = {
      get: jest.fn().mockResolvedValue(new Set(['user:get-all'])),
      set: jest.fn(),
    } as Cache;
    const guard = new AuthorizationGuard(reflector, cache);

    await expect(guard.canActivate(context)).resolves.toBe(false);
    expect(permissionFind).not.toHaveBeenCalled();
  });

  it('applies explicit user permission denials over role permissions', async () => {
    const context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user: { id: 7 } }),
      }),
    } as ExecutionContext;
    const reflector = {
      getAllAndMerge: jest.fn().mockReturnValue(['user:get-all']),
    } as Reflector;
    jest.spyOn(Permission, 'find').mockResolvedValue([
      Object.assign(new Permission(), {
        resource: 'user',
        action: 'get-all',
      }),
    ]);
    jest.spyOn(UserPermission, 'find').mockResolvedValue([
      Object.assign(new UserPermission(), {
        isAllowed: false,
        permission: Object.assign(new Permission(), {
          resource: 'user',
          action: 'get-all',
        }),
      }),
    ]);
    const cache = {
      get: jest.fn().mockResolvedValue(undefined),
      set: jest.fn().mockResolvedValue(undefined),
    } as Cache;
    const guard = new AuthorizationGuard(reflector, cache);

    await expect(guard.canActivate(context)).resolves.toBe(false);
    expect(cache.set).toHaveBeenCalledWith('permissions:7', new Set());
  });
});
