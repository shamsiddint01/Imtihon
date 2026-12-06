import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UserUpdateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @IsOptional()
  @ApiProperty()
  firstName?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @IsOptional()
  @ApiProperty()
  lastName?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @IsOptional()
  @ApiProperty()
  username?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @IsOptional()
  @ApiProperty()
  password?: string;
}
