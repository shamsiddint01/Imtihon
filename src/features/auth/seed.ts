import { NestFactory } from '@nestjs/core';
import { DataSource, ILike } from 'typeorm';
import { AppModule } from '../../app.module';
import { Permission } from './entities/permission.entity';
import { Role } from './entities/role.entity';
import { RolePermission } from './entities/role-permission.entity';
import { User } from './entities/user.entity';
import { UserRole } from './entities/user-role.entity';

const requiredPermissions = [
  ['user', 'create'],
  ['user', 'get-all'],
  ['user', 'get-by-id'],
  ['user', 'update'],
  ['user', 'delete'],
  ['user', 'assign-role'],
  ['user', 'remove-role'],
  ['user', 'assign-permission'],
  ['user', 'remove-permission'],
  ['role', 'create'],
  ['role', 'get-all'],
  ['role', 'get-by-id'],
  ['role', 'update'],
  ['role', 'delete'],
  ['role', 'assign-permission'],
  ['role', 'remove-permission'],
  ['permission', 'create'],
  ['permission', 'get-all'],
  ['permission', 'get-by-id'],
  ['permission', 'update'],
  ['permission', 'delete'],
  ...[
    'language',
    'part-of-speech',
    'relation-rule',
    'pronunciation-category',
    'property-category',
    'property',
    'domain',
    'dictionary',
    'word',
    'pronunciation',
    'meaning',
    'example',
    'translation',
    'collocation',
    'learning-progress',
    'word-list-category',
    'word-list',
    'word-list-item',
  ].flatMap((resource) =>
    ['create', 'get-all', 'get-by-id', 'update', 'delete'].map(
      (action) => [resource, action] as const,
    ),
  ),
  ...[
    'pos-property-category',
    'meaning-domain',
    'meaning-property',
    'meaning-relation',
  ].flatMap((resource) =>
    ['create', 'get-all', 'delete'].map(
      (action) => [resource, action] as const,
    ),
  ),
] as const;

async function seedRbac() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const dataSource = app.get(DataSource);
    const adminUsername = process.env.ADMIN_USERNAME?.trim();

    await dataSource.transaction(async (manager) => {
      const permissions = manager.getRepository(Permission);
      const roles = manager.getRepository(Role);
      const rolePermissions = manager.getRepository(RolePermission);
      const users = manager.getRepository(User);
      const userRoles = manager.getRepository(UserRole);

      let administratorRole = await roles.findOneBy({
        title: ILike('Administrator'),
      });
      if (!administratorRole) {
        administratorRole = await roles.save(
          roles.create({ title: 'Administrator' }),
        );
      }

      for (const [resource, action] of requiredPermissions) {
        let permission = await permissions.findOneBy({
          resource: ILike(resource),
          action: ILike(action),
        });
        if (!permission) {
          permission = await permissions.save(
            permissions.create({ resource, action }),
          );
        }

        const alreadyAssigned = await rolePermissions.existsBy({
          roleId: administratorRole.id,
          permissionId: permission.id,
        });
        if (!alreadyAssigned) {
          await rolePermissions.save(
            rolePermissions.create({
              roleId: administratorRole.id,
              permissionId: permission.id,
            }),
          );
        }
      }

      if (adminUsername) {
        const matchingUsers = await users.findBy({
          username: ILike(adminUsername),
        });
        if (matchingUsers.length === 0) {
          throw new Error('ADMIN_USERNAME must match an existing user.');
        }
        if (matchingUsers.length > 1) {
          throw new Error('ADMIN_USERNAME matches more than one user.');
        }
        const [user] = matchingUsers;

        const alreadyAssigned = await userRoles.existsBy({
          userId: user.id,
          roleId: administratorRole.id,
        });
        if (!alreadyAssigned) {
          await userRoles.save(
            userRoles.create({
              userId: user.id,
              roleId: administratorRole.id,
            }),
          );
        }
      }
    });

    console.info('RBAC permissions and Administrator role are ready.');
    if (adminUsername) {
      console.info(
        'Administrator role assigned to the requested existing user.',
      );
    }
  } finally {
    await app.close();
  }
}

seedRbac().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
