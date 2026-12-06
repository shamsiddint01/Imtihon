import { ApiProperty } from "@nestjs/swagger";

export class RoleListDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: "Editor" })
  title: string;

  @ApiProperty({ nullable: true, example: "Can edit dictionary entries." })
  description: string | null;
}
