import { ApiProperty } from '@nestjs/swagger';

export class PermissionListDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  resource: string;

  @ApiProperty()
  action: string;

  @ApiProperty()
  description?: string;
}
