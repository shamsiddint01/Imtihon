import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class RoleUpdateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @IsOptional()
  @ApiPropertyOptional({ example: "Editor" })
  title?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ nullable: true, example: "Updated role description." })
  description?: string | null;
}
