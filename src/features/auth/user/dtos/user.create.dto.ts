import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class UserCreateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @ApiProperty()
  firstName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @ApiProperty()
  lastName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @ApiProperty()
  username: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty()
  password: string;
}
