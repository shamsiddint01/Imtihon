import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RoleCreateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty({ example: "Editor" })
  title: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    nullable: true,
    example: "Can edit dictionary entries.",
  })
  description?: string | null;
}
