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
import { PermissionCreateDto } from './dtos/permission.create.dto';
import { Permission } from '../entities/permission.entity';
import { ILike, In, Not } from 'typeorm';
import { PermissionUpdateDto } from './dtos/permission.update.dto';
import { plainToInstance } from 'class-transformer';
import { PermissionListDto } from './dtos/permission.list.dto';
import { RolePermission } from '../entities/role-permission.entity';
import { Requires } from '../../../core/decorators/requires.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '../entities/user-role.entity';
import { Cache } from '@nestjs/cache-manager';

@Controller('v1/permissions')
@ApiBearerAuth()
export class PermissionPublicController {
  constructor(private cache: Cache) {}

  @Post('create')
  @Requires('permission:create')
  async create(@Body() payload: PermissionCreateDto) {
    const alreadyExists = await Permission.existsBy({
      resource: ILike(payload.resource),
      action: ILike(payload.action),
    });
    if (alreadyExists) {
      throw new ConflictException(
        'Permission with given resource and action already exists.',
      );
    }

    // let newPermission: Permission = payload as Permission;
    let newPermission: Permission = Permission.create(payload as Permission);
    await Permission.save(newPermission);
    return newPermission;
  }

  @Get('get-all')
  @Requires('permission:get-all')
  async getAll() {
    const permissions = await Permission.find();
    return plainToInstance(PermissionListDto, permissions);
  }

  @Patch('update/:id')
  @Requires('permission:update')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: PermissionUpdateDto,
  ) {
    let permission = await Permission.findOneBy({ id: id });
    if (!permission) {
      throw new NotFoundException('Permission with given id does not exist.');
    }

    permission.resource = payload.resource ?? permission.resource;
    permission.action = payload.action ?? permission.action;
    permission.description = payload.description ?? permission.description;

    const alreadyExists = await Permission.existsBy({
      id: Not(permission.id),
      resource: ILike(permission.resource),
      action: ILike(permission.action),
    });

    if (alreadyExists) {
      throw new ConflictException(
        'Permission with given resource and action already exists.',
      );
    }

    await Permission.save(permission);
    await this.clearPermissionsCache(permission.id);

    return permission;
  }

  @Get('get-by-id/:id')
  @Requires('permission:get-by-id')
  async getById(@Param('id', ParseIntPipe) id: number) {
    const permission = await Permission.findOneBy({ id });
    if (!permission) {
      throw new NotFoundException('Permission with given id does not exist.');
    }

    return permission;
  }

  @Delete('delete/:id')
  @Requires('permission:delete')
  async delete(@Param('id', ParseIntPipe) id: number) {
    let permission = await Permission.findOneBy({ id: id });
    if (!permission) {
      throw new NotFoundException('Permission with given id does not exist.');
    }

    const isUsed = await RolePermission.existsBy({
      permissionId: permission.id,
    });
    if (isUsed) {
      throw new BadRequestException('Permission is being used.');
    }

    await Permission.remove(permission);
  }

  private async clearPermissionsCache(permissionId: number) {
    const rolePermissions = await RolePermission.findBy({ permissionId });
    const roleIds = [...new Set(rolePermissions.map(({ roleId }) => roleId))];
    if (roleIds.length === 0) {
      return;
    }

    const userRoles = await UserRole.findBy({ roleId: In(roleIds) });
    await Promise.all(
      [...new Set(userRoles.map(({ userId }) => userId))].map((userId) =>
        this.cache.del(`permissions:${userId}`),
      ),
    );
  }
}
