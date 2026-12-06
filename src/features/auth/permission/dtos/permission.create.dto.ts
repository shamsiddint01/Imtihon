import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PermissionCreateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @ApiProperty({ example: "word" })
  resource: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @ApiProperty({ example: "create" })
  action: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ nullable: true, example: "Create dictionary words." })
  description?: string | null;
}
