import { IsOptional, IsString, MaxLength } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class PermissionUpdateDto {
  @IsString()
  @MaxLength(32)
  @IsOptional()
  @ApiPropertyOptional({ example: "word" })
  resource?: string;

  @IsString()
  @MaxLength(32)
  @IsOptional()
  @ApiPropertyOptional({ example: "update" })
  action?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ nullable: true, example: "Update dictionary words." })
  description?: string | null;
}
