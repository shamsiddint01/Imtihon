import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PermissionListDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: "word" })
  resource: string;

  @ApiProperty({ example: "create" })
  action: string;

  @ApiPropertyOptional({ nullable: true, example: "Create dictionary words." })
  description?: string;
}
