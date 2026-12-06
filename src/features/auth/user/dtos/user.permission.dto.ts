import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsInt, Min } from "class-validator";

export class UserPermissionDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  permissionId: number;

  @IsBoolean()
  @ApiProperty({ example: false })
  isAllowed: boolean;
}
