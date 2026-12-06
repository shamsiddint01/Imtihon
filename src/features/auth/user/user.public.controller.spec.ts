import { Cache } from '@nestjs/cache-manager';
import { JwtService } from '@nestjs/jwt';
import { Permission } from '../entities/permission.entity';
import { Role } from '../entities/role.entity';
import { User } from '../entities/user.entity';
import { UserPermission } from '../entities/user-permission.entity';
import { UserRole } from '../entities/user-role.entity';
import { UserPublicController } from './user.public.controller';
import { verifyPassword } from './password';

describe('UserPublicController', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('does not expose passwords in user listings', async () => {
    const user = Object.assign(new User(), {
      id: 1,
      firstName: 'Ada',
      lastName: 'Lovelace',
      username: 'ada',
      password: 'stored-hash',
    });
    jest.spyOn(User, 'find').mockResolvedValue([user]);
    const controller = new UserPublicController(
      { signAsync: jest.fn() } as JwtService,
      { del: jest.fn() } as Cache,
    );

    const result = await controller.getAll();

    expect(result).toEqual([
      { id: 1, firstName: 'Ada', lastName: 'Lovelace', username: 'ada' },
    ]);
    expect(result[0]).not.toHaveProperty('password');
  });

  it('keeps legacy sign-in working and upgrades its password hash', async () => {
    const user = Object.assign(new User(), {
      id: 1,
      username: 'ada',
      password: 'legacy-password',
    });
    jest.spyOn(User, 'findOneBy').mockResolvedValue(user);
    jest.spyOn(User, 'save').mockResolvedValue(user);
    jest.spyOn(Permission, 'find').mockResolvedValue([]);
    jest.spyOn(UserPermission, 'find').mockResolvedValue([]);
    const controller = new UserPublicController(
      { signAsync: jest.fn().mockResolvedValue('access-token') } as JwtService,
      { del: jest.fn() } as Cache,
    );

    const result = await controller.signIn({
      login: 'ada',
      password: 'legacy-password',
    });

    expect(result.accessToken).toBe('access-token');
    await expect(
      verifyPassword('legacy-password', user.password),
    ).resolves.toBe(true);
  });

  it('invalidates cached permissions after assigning a role', async () => {
    jest.spyOn(User, 'existsBy').mockResolvedValue(true);
    jest.spyOn(Role, 'existsBy').mockResolvedValue(true);
    jest.spyOn(UserRole, 'existsBy').mockResolvedValue(false);
    jest.spyOn(UserRole, 'create').mockImplementation(() => new UserRole());
    jest.spyOn(UserRole, 'save').mockResolvedValue(new UserRole());
    const cache = { del: jest.fn().mockResolvedValue(undefined) } as Cache;
    const controller = new UserPublicController(
      { signAsync: jest.fn() } as JwtService,
      cache,
    );

    await controller.assignRole(7, { roleId: 9 });

    expect(cache.del).toHaveBeenCalledWith('permissions:7');
  });

  it('invalidates cached permissions after removing a role', async () => {
    jest
      .spyOn(UserRole, 'findOneBy')
      .mockResolvedValue(
        Object.assign(new UserRole(), { userId: 7, roleId: 9 }),
      );
    jest.spyOn(UserRole, 'remove').mockResolvedValue(new UserRole());
    const cache = { del: jest.fn().mockResolvedValue(undefined) } as Cache;
    const controller = new UserPublicController(
      { signAsync: jest.fn() } as JwtService,
      cache,
    );

    await controller.removeRole(7, 9);

    expect(cache.del).toHaveBeenCalledWith('permissions:7');
  });

  it('invalidates cached permissions after setting a user permission override', async () => {
    jest.spyOn(User, 'existsBy').mockResolvedValue(true);
    jest.spyOn(Permission, 'existsBy').mockResolvedValue(true);
    jest.spyOn(UserPermission, 'findOneBy').mockResolvedValue(null);
    jest
      .spyOn(UserPermission, 'create')
      .mockImplementation(() => new UserPermission());
    jest
      .spyOn(UserPermission, 'save')
      .mockResolvedValue(new UserPermission());
    const cache = { del: jest.fn().mockResolvedValue(undefined) } as Cache;
    const controller = new UserPublicController(
      { signAsync: jest.fn() } as JwtService,
      cache,
    );

    await controller.assignPermission(7, {
      permissionId: 9,
      isAllowed: false,
    });

    expect(cache.del).toHaveBeenCalledWith('permissions:7');
  });
});
