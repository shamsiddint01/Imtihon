import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PermissionCreateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @ApiProperty()
  resource: string;

  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @ApiProperty()
  action: string;

  @IsString()
  @IsOptional()
  @ApiProperty()
  description?: string;
}
