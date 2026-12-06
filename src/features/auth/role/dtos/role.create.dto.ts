import { IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RoleCreateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty()
  title: string;
}
