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
} from "@nestjs/common";
import { PermissionCreateDto } from "./dtos/permission.create.dto";
import { Permission } from "../entities/permission.entity";
import { ILike, In, Not } from "typeorm";
import { PermissionUpdateDto } from "./dtos/permission.update.dto";
import { plainToInstance } from "class-transformer";
import { PermissionListDto } from "./dtos/permission.list.dto";
import { RolePermission } from "../entities/role-permission.entity";
import { Requires } from "../../../core/decorators/requires.decorator";
import { UserRole } from "../entities/user-role.entity";
import { UserPermission } from "../entities/user-permission.entity";
import { Cache } from "@nestjs/cache-manager";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

@Controller("v1/permissions")
@ApiTags("Permissions")
@ApiBearerAuth("bearer")
@ApiBadRequestResponse({ description: "So‘rov ma’lumotlari noto‘g‘ri." })
@ApiUnauthorizedResponse({ description: "Kirish tokeni yo‘q yoki noto‘g‘ri." })
@ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
export class PermissionPublicController {
  constructor(private cache: Cache) {}

  @Post("create")
  @Requires("permission:create")
  @ApiOperation({ summary: "Yangi ruxsat yaratish" })
  @ApiCreatedResponse({ type: PermissionListDto })
  @ApiConflictResponse({ description: "Bu ruxsat allaqachon mavjud." })
  async create(@Body() payload: PermissionCreateDto) {
    const alreadyExists = await Permission.existsBy({
      resource: ILike(payload.resource),
      action: ILike(payload.action),
    });
    if (alreadyExists) {
      throw new ConflictException(
        "Permission with given resource and action already exists.",
      );
    }

    const newPermission = Permission.create({
      resource: payload.resource,
      action: payload.action,
      description: payload.description ?? null,
    });
    await Permission.save(newPermission);
    return newPermission;
  }

  @Get("get-all")
  @Requires("permission:get-all")
  @ApiOperation({ summary: "Barcha ruxsatlarni olish" })
  @ApiOkResponse({ type: PermissionListDto, isArray: true })
  async getAll() {
    const permissions = await Permission.find();
    return plainToInstance(PermissionListDto, permissions);
  }

  @Patch("update/:id")
  @Requires("permission:update")
  @ApiOperation({ summary: "Ruxsat ma’lumotlarini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ type: PermissionListDto })
  @ApiNotFoundResponse({ description: "Ruxsat topilmadi." })
  @ApiConflictResponse({ description: "Bu ruxsat allaqachon mavjud." })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: PermissionUpdateDto,
  ) {
    const permission = await Permission.findOneBy({ id });
    if (!permission) {
      throw new NotFoundException("Permission with given id does not exist.");
    }

    permission.resource = payload.resource ?? permission.resource;
    permission.action = payload.action ?? permission.action;
    if (payload.description !== undefined) {
      permission.description = payload.description;
    }

    const alreadyExists = await Permission.existsBy({
      id: Not(permission.id),
      resource: ILike(permission.resource),
      action: ILike(permission.action),
    });

    if (alreadyExists) {
      throw new ConflictException(
        "Permission with given resource and action already exists.",
      );
    }

    await Permission.save(permission);
    await this.clearPermissionsCache(permission.id);

    return permission;
  }

  @Get("get-by-id/:id")
  @Requires("permission:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha ruxsatni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ type: PermissionListDto })
  @ApiNotFoundResponse({ description: "Ruxsat topilmadi." })
  async getById(@Param("id", ParseIntPipe) id: number) {
    const permission = await Permission.findOneBy({ id });
    if (!permission) {
      throw new NotFoundException("Permission with given id does not exist.");
    }

    return permission;
  }

  @Delete("delete/:id")
  @Requires("permission:delete")
  @ApiOperation({ summary: "Ruxsatni o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Ruxsat o‘chirildi." })
  @ApiNotFoundResponse({ description: "Ruxsat topilmadi." })
  async delete(@Param("id", ParseIntPipe) id: number) {
    const permission = await Permission.findOneBy({ id });
    if (!permission) {
      throw new NotFoundException("Permission with given id does not exist.");
    }

    const isUsedByRole = await RolePermission.existsBy({
      permissionId: permission.id,
    });
    const isUsedByUser = await UserPermission.existsBy({
      permissionId: permission.id,
    });
    if (isUsedByRole || isUsedByUser) {
      throw new BadRequestException("Permission is being used.");
    }

    await Permission.remove(permission);
  }

  private async clearPermissionsCache(permissionId: number) {
    const rolePermissions = await RolePermission.findBy({ permissionId });
    const roleIds = [...new Set(rolePermissions.map(({ roleId }) => roleId))];
    const userRoles =
      roleIds.length > 0 ? await UserRole.findBy({ roleId: In(roleIds) }) : [];
    const directPermissions = await UserPermission.findBy({ permissionId });
    const userIds = new Set([
      ...userRoles.map(({ userId }) => userId),
      ...directPermissions.map(({ userId }) => userId),
    ]);
    await Promise.all(
      [...userIds].map((userId) => this.cache.del(`permissions:${userId}`)),
    );
  }
}
