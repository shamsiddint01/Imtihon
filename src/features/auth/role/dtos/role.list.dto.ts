import { ApiProperty } from '@nestjs/swagger';

export class RoleListDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  title: string;
}
