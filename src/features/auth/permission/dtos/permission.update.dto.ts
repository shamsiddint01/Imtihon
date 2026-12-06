import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PermissionUpdateDto {
  @IsString()
  @MaxLength(64)
  @IsOptional()
  @ApiProperty()
  resource?: string;

  @IsString()
  @MaxLength(64)
  @IsOptional()
  @ApiProperty()
  action?: string;

  @IsString()
  @IsOptional()
  @ApiProperty()
  description?: string;
}
