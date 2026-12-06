import { Cache } from '@nestjs/cache-manager';
import { Permission } from '../entities/permission.entity';
import { RolePermission } from '../entities/role-permission.entity';
import { UserRole } from '../entities/user-role.entity';
import { UserPermission } from '../entities/user-permission.entity';
import { PermissionPublicController } from './permission.public.controller';

describe('PermissionPublicController', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('invalidates affected users after updating a permission', async () => {
    const permission = Object.assign(new Permission(), {
      id: 4,
      resource: 'user',
      action: 'get-all',
      description: null,
    });
    jest.spyOn(Permission, 'findOneBy').mockResolvedValue(permission);
    jest.spyOn(Permission, 'existsBy').mockResolvedValue(false);
    jest.spyOn(Permission, 'save').mockResolvedValue(permission);
    jest
      .spyOn(RolePermission, 'findBy')
      .mockResolvedValue([Object.assign(new RolePermission(), { roleId: 3 })]);
    jest
      .spyOn(UserRole, 'findBy')
      .mockResolvedValue([Object.assign(new UserRole(), { userId: 7 })]);
    jest.spyOn(UserPermission, 'findBy').mockResolvedValue([]);
    const cache = { del: jest.fn().mockResolvedValue(undefined) } as Cache;
    const controller = new PermissionPublicController(cache);

    await controller.update(4, { resource: 'user', action: 'get-by-id' });

    expect(cache.del).toHaveBeenCalledWith('permissions:7');
  });

  it('invalidates cached permissions for users with direct overrides', async () => {
    const permission = Object.assign(new Permission(), {
      id: 4,
      resource: 'user',
      action: 'get-all',
      description: null,
    });
    jest.spyOn(Permission, 'findOneBy').mockResolvedValue(permission);
    jest.spyOn(Permission, 'existsBy').mockResolvedValue(false);
    jest.spyOn(Permission, 'save').mockResolvedValue(permission);
    jest.spyOn(RolePermission, 'findBy').mockResolvedValue([]);
    jest
      .spyOn(UserPermission, 'findBy')
      .mockResolvedValue([
        Object.assign(new UserPermission(), { userId: 8, permissionId: 4 }),
      ]);
    const cache = { del: jest.fn().mockResolvedValue(undefined) } as Cache;
    const controller = new PermissionPublicController(cache);

    await controller.update(4, { resource: 'user', action: 'get-by-id' });

    expect(cache.del).toHaveBeenCalledWith('permissions:8');
  });
});
