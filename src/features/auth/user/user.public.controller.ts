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
} from '@nestjs/common';
import { User } from '../entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { Permission } from '../entities/permission.entity';
import { UserCreateDto } from './dtos/user.create.dto';
import { UserUpdateDto } from './dtos/user.update.dto';
import { UserListDto } from './dtos/user.list.dto';
import { UserRoleDto } from './dtos/user.role.dto';
import { UserRole } from '../entities/user-role.entity';
import { Role } from '../entities/role.entity';
import { ILike, Not } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Requires } from '../../../core/decorators/requires.decorator';
import { Cache } from '@nestjs/cache-manager';
import { hashPassword, isHashedPassword, verifyPassword } from './password';

export class UserSignInDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  login: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password: string;
}

@Controller('v1/users')
export class UserPublicController {
  constructor(
    private jwt: JwtService,
    private cache: Cache,
  ) {}

  @Post('create')
  @Requires('user:create')
  async create(@Body() payload: UserCreateDto) {
    const alreadyExists = await User.existsBy({
      username: ILike(payload.username),
    });
    if (alreadyExists) {
      throw new ConflictException('User with given username already exists.');
    }

    const user = User.create({
      firstName: payload.firstName,
      lastName: payload.lastName,
      username: payload.username,
      password: await hashPassword(payload.password),
    });
    await User.save(user);
    return this.toUserListDto(user);
  }

  @Get('get-all')
  @Requires('user:get-all')
  async getAll() {
    const users = await User.find();
    return this.toUserListDto(users);
  }

  @Get('get-by-id/:id')
  @Requires('user:get-by-id')
  async getById(@Param('id', ParseIntPipe) id: number) {
    const user = await User.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User with given id does not exist.');
    }

    return this.toUserListDto(user);
  }

  @Patch('update/:id')
  @Requires('user:update')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UserUpdateDto,
  ) {
    const user = await User.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User with given id does not exist.');
    }

    if (payload.username) {
      const alreadyExists = await User.existsBy({
        id: Not(user.id),
        username: ILike(payload.username),
      });
      if (alreadyExists) {
        throw new ConflictException('User with given username already exists.');
      }
    }

    user.firstName = payload.firstName ?? user.firstName;
    user.lastName = payload.lastName ?? user.lastName;
    user.username = payload.username ?? user.username;
    if (payload.password) {
      user.password = await hashPassword(payload.password);
    }

    await User.save(user);
    return this.toUserListDto(user);
  }

  @Delete('delete/:id')
  @Requires('user:delete')
  async delete(@Param('id', ParseIntPipe) id: number) {
    const user = await User.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User with given id does not exist.');
    }

    await User.remove(user);
    await this.cache.del(`permissions:${user.id}`);
  }

  @Post('assign-role/:id')
  @Requires('user:assign-role')
  async assignRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UserRoleDto,
  ) {
    const userExists = await User.existsBy({ id });
    if (!userExists) {
      throw new NotFoundException('User with given id does not exist.');
    }

    const roleExists = await Role.existsBy({ id: payload.roleId });
    if (!roleExists) {
      throw new NotFoundException('Role with given id does not exist.');
    }

    const alreadyAssigned = await UserRole.existsBy({
      userId: id,
      roleId: payload.roleId,
    });
    if (alreadyAssigned) {
      throw new ConflictException('Role is already assigned to this user.');
    }

    await UserRole.save(
      UserRole.create({ userId: id, roleId: payload.roleId }),
    );
    await this.cache.del(`permissions:${id}`);
    return { userId: id, roleId: payload.roleId };
  }

  @Delete('remove-role/:id/:roleId')
  @Requires('user:remove-role')
  async removeRole(
    @Param('id', ParseIntPipe) id: number,
    @Param('roleId', ParseIntPipe) roleId: number,
  ) {
    const userRole = await UserRole.findOneBy({ userId: id, roleId });
    if (!userRole) {
      throw new NotFoundException('User role assignment does not exist.');
    }

    await UserRole.remove(userRole);
    await this.cache.del(`permissions:${id}`);
  }

  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body() payload: UserSignInDto) {
    const user = await User.findOneBy({ username: payload.login });
    if (!user) {
      throw new UnauthorizedException('Wrong login or password.');
    }

    const passwordMatches = isHashedPassword(user.password)
      ? await verifyPassword(payload.password, user.password)
      : user.password === payload.password;
    if (!passwordMatches) {
      throw new UnauthorizedException('Wrong login or password.');
    }

    if (!isHashedPassword(user.password)) {
      user.password = await hashPassword(payload.password);
      await User.save(user);
    }

    const jwtPayload = { id: user.id };
    const accessToken = await this.jwt.signAsync(jwtPayload);

    const userPermissions = await Permission.find({
      where: { roles: { role: { users: { userId: user.id } } } },
    });

    const permissions = new Set(
      userPermissions.map((x) => `${x.resource}:${x.action}`),
    );

    return { accessToken: accessToken, permissions: [...permissions] };
  }

  private toUserListDto(users: User | User[]) {
    return plainToInstance(UserListDto, users, {
      excludeExtraneousValues: true,
    });
  }
}
