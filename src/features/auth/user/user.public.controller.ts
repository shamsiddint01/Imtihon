import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import { User } from "../entities/user.entity";
import { JwtService } from "@nestjs/jwt";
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
  ApiProperty,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { IsString, MaxLength, MinLength } from "class-validator";
import { Permission } from "../entities/permission.entity";
import { UserCreateDto } from "./dtos/user.create.dto";
import { UserUpdateDto } from "./dtos/user.update.dto";
import { UserListDto } from "./dtos/user.list.dto";
import { UserRoleDto } from "./dtos/user.role.dto";
import { UserPermissionDto } from "./dtos/user.permission.dto";
import { UserRole } from "../entities/user-role.entity";
import { UserPermission } from "../entities/user-permission.entity";
import { Role } from "../entities/role.entity";
import { ILike, Not } from "typeorm";
import { plainToInstance } from "class-transformer";
import { Requires } from "../../../core/decorators/requires.decorator";
import { Cache } from "@nestjs/cache-manager";
import { hashPassword, isHashedPassword, verifyPassword } from "./password";
import { handleDatabaseError } from "../../../core/database/database-error";

export class UserSignInDto {
  @ApiProperty({ example: "ada.lovelace" })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  login: string;

  @ApiProperty({ example: "ExamplePassword123!" })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password: string;
}

@Controller("v1/users")
@ApiBadRequestResponse({ description: "So‘rov ma’lumotlari noto‘g‘ri." })
@ApiUnauthorizedResponse({ description: "Kirish tokeni yo‘q yoki noto‘g‘ri." })
export class UserPublicController {
  constructor(
    private jwt: JwtService,
    private cache: Cache,
  ) {}

  @Post("create")
  @Requires("user:create")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "Yangi foydalanuvchi yaratish" })
  @ApiCreatedResponse({
    type: UserListDto,
    description: "Foydalanuvchi yaratildi.",
  })
  @ApiConflictResponse({ description: "Bu nomdagi foydalanuvchi mavjud." })
  async create(@Body() payload: UserCreateDto) {
    const alreadyExists = await User.existsBy({
      username: ILike(payload.username),
    });
    if (alreadyExists) {
      throw new ConflictException("User with given username already exists.");
    }

    const user = User.create({
      firstName: payload.firstName,
      lastName: payload.lastName,
      username: payload.username,
      profileImage: payload.profileImage ?? null,
      gender: payload.gender,
      birthDate: payload.birthDate,
      password: await hashPassword(payload.password),
      phoneNumber: payload.phoneNumber,
    });
    try {
      await User.save(user);
    } catch (error) {
      handleDatabaseError(error);
    }
    return this.toUserListDto(user);
  }

  @Get("get-all")
  @Requires("user:get-all")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "Barcha foydalanuvchilarni olish" })
  @ApiOkResponse({ type: UserListDto, isArray: true })
  async getAll() {
    const users = await User.find();
    return this.toUserListDto(users);
  }

  @Get("get-by-id/:id")
  @Requires("user:get-by-id")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "ID bo‘yicha foydalanuvchini olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ type: UserListDto })
  @ApiNotFoundResponse({ description: "Foydalanuvchi topilmadi." })
  async getById(@Param("id", ParseIntPipe) id: number) {
    const user = await User.findOneBy({ id });
    if (!user) {
      throw new NotFoundException("User with given id does not exist.");
    }

    return this.toUserListDto(user);
  }

  @Patch("update/:id")
  @Requires("user:update")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "Foydalanuvchi ma’lumotlarini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ type: UserListDto })
  @ApiNotFoundResponse({ description: "Foydalanuvchi topilmadi." })
  @ApiConflictResponse({ description: "Bu nomdagi foydalanuvchi mavjud." })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UserUpdateDto,
  ) {
    const user = await User.findOneBy({ id });
    if (!user) {
      throw new NotFoundException("User with given id does not exist.");
    }

    if (payload.username) {
      const alreadyExists = await User.existsBy({
        id: Not(user.id),
        username: ILike(payload.username),
      });
      if (alreadyExists) {
        throw new ConflictException("User with given username already exists.");
      }
    }

    user.firstName = payload.firstName ?? user.firstName;
    user.lastName = payload.lastName ?? user.lastName;
    user.username = payload.username ?? user.username;
    if (payload.profileImage !== undefined) {
      user.profileImage = payload.profileImage;
    }
    user.gender = payload.gender ?? user.gender;
    user.birthDate = payload.birthDate ?? user.birthDate;
    user.phoneNumber = payload.phoneNumber ?? user.phoneNumber;
    if (payload.password) {
      user.password = await hashPassword(payload.password);
    }

    try {
      await User.save(user);
    } catch (error) {
      handleDatabaseError(error);
    }
    return this.toUserListDto(user);
  }

  @Delete("delete/:id")
  @Requires("user:delete")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "Foydalanuvchini o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Foydalanuvchi o‘chirildi." })
  @ApiNotFoundResponse({ description: "Foydalanuvchi topilmadi." })
  async delete(@Param("id", ParseIntPipe) id: number) {
    const user = await User.findOneBy({ id });
    if (!user) {
      throw new NotFoundException("User with given id does not exist.");
    }

    await User.remove(user);
    await this.cache.del(`permissions:${user.id}`);
  }

  @Post("assign-role/:id")
  @Requires("user:assign-role")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "Rolni foydalanuvchiga biriktirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiCreatedResponse({
    description: "Rol foydalanuvchiga biriktirildi.",
    schema: { example: { userId: 1, roleId: 1 } },
  })
  @ApiNotFoundResponse({ description: "Foydalanuvchi yoki rol topilmadi." })
  @ApiConflictResponse({ description: "Rol allaqachon biriktirilgan." })
  async assignRole(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UserRoleDto,
  ) {
    const userExists = await User.existsBy({ id });
    if (!userExists) {
      throw new NotFoundException("User with given id does not exist.");
    }

    const roleExists = await Role.existsBy({ id: payload.roleId });
    if (!roleExists) {
      throw new NotFoundException("Role with given id does not exist.");
    }

    const alreadyAssigned = await UserRole.existsBy({
      userId: id,
      roleId: payload.roleId,
    });
    if (alreadyAssigned) {
      throw new ConflictException("Role is already assigned to this user.");
    }

    try {
      await UserRole.save(
        UserRole.create({ userId: id, roleId: payload.roleId }),
      );
    } catch (error) {
      handleDatabaseError(error);
    }
    await this.cache.del(`permissions:${id}`);
    return { userId: id, roleId: payload.roleId };
  }

  @Delete("remove-role/:id/:roleId")
  @Requires("user:remove-role")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "Rolni foydalanuvchidan olib tashlash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiParam({ name: "roleId", type: Number, example: 1 })
  @ApiOkResponse({ description: "Rol foydalanuvchidan olib tashlandi." })
  @ApiNotFoundResponse({ description: "Biriktirilgan rol topilmadi." })
  async removeRole(
    @Param("id", ParseIntPipe) id: number,
    @Param("roleId", ParseIntPipe) roleId: number,
  ) {
    const userRole = await UserRole.findOneBy({ userId: id, roleId });
    if (!userRole) {
      throw new NotFoundException("User role assignment does not exist.");
    }

    await UserRole.remove(userRole);
    await this.cache.del(`permissions:${id}`);
  }

  @Get("get-roles/:id")
  @Requires("user:get-by-id")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "Foydalanuvchi rollarini olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Foydalanuvchi rollari." })
  @ApiNotFoundResponse({ description: "Foydalanuvchi topilmadi." })
  async getRoles(@Param("id", ParseIntPipe) id: number) {
    const userExists = await User.existsBy({ id });
    if (!userExists) {
      throw new NotFoundException("User with given id does not exist.");
    }

    return UserRole.find({
      where: { userId: id },
      relations: { role: true },
    });
  }

  @Get("get-permissions/:id")
  @Requires("user:get-by-id")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "Foydalanuvchi ruxsatlarini olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Foydalanuvchi ruxsatlari." })
  @ApiNotFoundResponse({ description: "Foydalanuvchi topilmadi." })
  async getPermissions(@Param("id", ParseIntPipe) id: number) {
    const userExists = await User.existsBy({ id });
    if (!userExists) {
      throw new NotFoundException("User with given id does not exist.");
    }

    return UserPermission.find({
      where: { userId: id },
      relations: { permission: true },
    });
  }

  @Post("assign-permission/:id")
  @Requires("user:assign-permission")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({
    summary: "Foydalanuvchiga bevosita ruxsat berish yoki bekor qilish",
  })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiCreatedResponse({
    description: "Foydalanuvchi ruxsati yangilandi.",
    schema: { example: { userId: 1, permissionId: 1, isAllowed: true } },
  })
  @ApiNotFoundResponse({ description: "Foydalanuvchi yoki ruxsat topilmadi." })
  async assignPermission(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: UserPermissionDto,
  ) {
    const userExists = await User.existsBy({ id });
    if (!userExists) {
      throw new NotFoundException("User with given id does not exist.");
    }

    const permissionExists = await Permission.existsBy({
      id: payload.permissionId,
    });
    if (!permissionExists) {
      throw new NotFoundException("Permission with given id does not exist.");
    }

    let userPermission = await UserPermission.findOneBy({
      userId: id,
      permissionId: payload.permissionId,
    });
    if (!userPermission) {
      userPermission = UserPermission.create({
        userId: id,
        permissionId: payload.permissionId,
        isAllowed: payload.isAllowed,
      });
    } else {
      userPermission.isAllowed = payload.isAllowed;
    }

    try {
      await UserPermission.save(userPermission);
    } catch (error) {
      handleDatabaseError(error);
    }
    await this.cache.del(`permissions:${id}`);
    return {
      userId: id,
      permissionId: payload.permissionId,
      isAllowed: payload.isAllowed,
    };
  }

  @Delete("remove-permission/:id/:permissionId")
  @Requires("user:remove-permission")
  @ApiTags("Users")
  @ApiBearerAuth("bearer")
  @ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
  @ApiOperation({ summary: "Bevosita ruxsatni foydalanuvchidan olib tashlash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiParam({ name: "permissionId", type: Number, example: 2 })
  @ApiOkResponse({ description: "Ruxsat foydalanuvchidan olib tashlandi." })
  @ApiNotFoundResponse({ description: "Foydalanuvchi ruxsati topilmadi." })
  async removePermission(
    @Param("id", ParseIntPipe) id: number,
    @Param("permissionId", ParseIntPipe) permissionId: number,
  ) {
    const userPermission = await UserPermission.findOneBy({
      userId: id,
      permissionId,
    });
    if (!userPermission) {
      throw new NotFoundException("User permission override does not exist.");
    }

    await UserPermission.remove(userPermission);
    await this.cache.del(`permissions:${id}`);
  }

  @Post("sign-in")
  @HttpCode(200)
  @ApiTags("Auth")
  @ApiOperation({ summary: "Foydalanuvchi tizimga kirishi" })
  @ApiOkResponse({
    description: "Kirish muvaffaqiyatli.",
    schema: {
      example: { accessToken: "<JWT token>", permissions: ["user:get-all"] },
    },
  })
  @ApiUnauthorizedResponse({ description: "Login yoki parol noto‘g‘ri." })
  async signIn(@Body() payload: UserSignInDto) {
    const user = await User.findOneBy({ username: payload.login });
    if (!user) {
      throw new UnauthorizedException("Wrong login or password.");
    }

    const passwordMatches = isHashedPassword(user.password)
      ? await verifyPassword(payload.password, user.password)
      : user.password === payload.password;
    if (!passwordMatches) {
      throw new UnauthorizedException("Wrong login or password.");
    }

    if (!isHashedPassword(user.password)) {
      user.password = await hashPassword(payload.password);
      await User.save(user);
    }

    const jwtPayload = { id: user.id };
    const accessToken = await this.jwt.signAsync(jwtPayload);

    const rolePermissions = await Permission.find({
      where: { roles: { role: { users: { userId: user.id } } } },
    });

    const permissions = new Set(
      rolePermissions.map((x) => `${x.resource}:${x.action}`),
    );
    const userOverrides = await UserPermission.find({
      where: { userId: user.id },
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

    return { accessToken: accessToken, permissions: [...permissions] };
  }

  private toUserListDto(users: User | User[]) {
    return plainToInstance(UserListDto, users, {
      excludeExtraneousValues: true,
    });
  }
}
