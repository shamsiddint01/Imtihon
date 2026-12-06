import { ApiProperty } from "@nestjs/swagger";
import { IsInt, Min } from "class-validator";

export class UserRoleDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  roleId: number;
}
