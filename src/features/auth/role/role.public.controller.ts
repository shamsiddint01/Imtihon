import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { RoleCreateDto } from './dtos/role.create.dto';
import { Role } from '../entities/role.entity';
import { ILike, Not } from 'typeorm';
import { RoleUpdateDto } from './dtos/role.update.dto';
import { UserRole } from '../entities/user-role.entity';
import { plainToInstance } from 'class-transformer';
import { RoleListDto } from './dtos/role.list.dto';
import { Requires } from '../../../core/decorators/requires.decorator';
import { RolePermissionDto } from './dtos/role.permission.dto';
import { Permission } from '../entities/permission.entity';
import { RolePermission } from '../entities/role-permission.entity';
import { Cache } from '@nestjs/cache-manager';

@Controller('v1/roles')
export class RolePublicController {
  constructor(private cache: Cache) {}

  @Post('create')
  @Requires('role:create')
  async create(@Body() payload: RoleCreateDto) {
    const alreadyExists = await Role.existsBy({ title: ILike(payload.title) });
    if (alreadyExists) {
      throw new ConflictException('Role with given title already exists.');
    }

    // let newRole: Role = payload as Role;
    let newRole: Role = Role.create(payload as Role);
    await Role.save(newRole);
    return newRole;
  }

  @Get('get-all')
  @Requires('role:get-all')
  async getAll() {
    const roles = await Role.find();
    return plainToInstance(RoleListDto, roles);
  }

  @Get('get-by-id/:id')
  @Requires('role:get-by-id')
  async getById(@Param('id', ParseIntPipe) id: number) {
    const role = await Role.findOneBy({ id });
    if (!role) {
      throw new NotFoundException('Role with given id does not exist.');
    }

    return role;
  }

  @Patch('update/:id')
  @Requires('role:update')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: RoleUpdateDto,
  ) {
    let role = await Role.findOneBy({ id: id });
    if (!role) {
      throw new NotFoundException('Role with given id does not exist.');
    }

    role.title = payload.title ?? role.title;
    const alreadyExists = await Role.existsBy({
      id: Not(role.id),
      title: ILike(role.title),
    });
    if (alreadyExists) {
      throw new ConflictException('Role with given title already exists.');
    }

    await Role.save(role);

    return role;
  }

  @Delete('delete/:id')
  @Requires('role:delete')
  async delete(@Param('id', ParseIntPipe) id: number) {
    let role = await Role.findOneBy({ id: id });
    if (!role) {
      throw new NotFoundException('Role with given id does not exist.');
    }

    const isUsed = await UserRole.existsBy({ roleId: role.id });
    if (isUsed) {
      throw new BadRequestException('Role is being used.');
    }

    await Role.remove(role);
  }

  @Post('assign-permission/:id')
  @Requires('role:assign-permission')
  async assignPermission(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: RolePermissionDto,
  ) {
    const roleExists = await Role.existsBy({ id });
    if (!roleExists) {
      throw new NotFoundException('Role with given id does not exist.');
    }

    const permissionExists = await Permission.existsBy({
      id: payload.permissionId,
    });
    if (!permissionExists) {
      throw new NotFoundException('Permission with given id does not exist.');
    }

    const alreadyAssigned = await RolePermission.existsBy({
      roleId: id,
      permissionId: payload.permissionId,
    });
    if (alreadyAssigned) {
      throw new ConflictException(
        'Permission is already assigned to this role.',
      );
    }

    await RolePermission.save(
      RolePermission.create({ roleId: id, permissionId: payload.permissionId }),
    );
    await this.clearPermissionsCache(id);
    return { roleId: id, permissionId: payload.permissionId };
  }

  @Delete('remove-permission/:id/:permissionId')
  @Requires('role:remove-permission')
  async removePermission(
    @Param('id', ParseIntPipe) id: number,
    @Param('permissionId', ParseIntPipe) permissionId: number,
  ) {
    const rolePermission = await RolePermission.findOneBy({
      roleId: id,
      permissionId,
    });
    if (!rolePermission) {
      throw new NotFoundException('Role permission assignment does not exist.');
    }

    await RolePermission.remove(rolePermission);
    await this.clearPermissionsCache(id);
  }

  private async clearPermissionsCache(roleId: number) {
    const userRoles = await UserRole.findBy({ roleId });
    await Promise.all(
      [...new Set(userRoles.map(({ userId }) => userId))].map((userId) =>
        this.cache.del(`permissions:${userId}`),
      ),
    );
  }
}
