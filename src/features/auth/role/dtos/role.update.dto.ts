import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RoleUpdateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @IsOptional()
  @ApiProperty()
  title?: string;
}
