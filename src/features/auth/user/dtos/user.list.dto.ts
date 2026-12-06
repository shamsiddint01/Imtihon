import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class UserListDto {
  @Expose()
  @ApiProperty()
  id: number;

  @Expose()
  @ApiProperty()
  firstName: string;

  @Expose()
  @ApiProperty()
  lastName: string;

  @Expose()
  @ApiProperty()
  username: string;
}
