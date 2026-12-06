import { Cache } from '@nestjs/cache-manager';
import { Permission } from '../entities/permission.entity';
import { Role } from '../entities/role.entity';
import { RolePermission } from '../entities/role-permission.entity';
import { UserRole } from '../entities/user-role.entity';
import { RolePublicController } from './role.public.controller';

describe('RolePublicController', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('invalidates permissions for role users after assigning a permission', async () => {
    jest.spyOn(Role, 'existsBy').mockResolvedValue(true);
    jest.spyOn(Permission, 'existsBy').mockResolvedValue(true);
    jest.spyOn(RolePermission, 'existsBy').mockResolvedValue(false);
    jest
      .spyOn(RolePermission, 'create')
      .mockImplementation(() => new RolePermission());
    jest.spyOn(RolePermission, 'save').mockResolvedValue(new RolePermission());
    jest
      .spyOn(UserRole, 'findBy')
      .mockResolvedValue([
        Object.assign(new UserRole(), { userId: 7 }),
        Object.assign(new UserRole(), { userId: 8 }),
      ]);
    const cache = { del: jest.fn().mockResolvedValue(undefined) } as Cache;
    const controller = new RolePublicController(cache);

    await controller.assignPermission(3, { permissionId: 4 });

    expect(cache.del).toHaveBeenCalledWith('permissions:7');
    expect(cache.del).toHaveBeenCalledWith('permissions:8');
  });
});
