import { Expose } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { Gender } from "../../../../core/database/enums";

export class UserListDto {
  @Expose()
  @ApiProperty({ example: 1 })
  id: number;

  @Expose()
  @ApiProperty({ example: "Ada" })
  firstName: string;

  @Expose()
  @ApiProperty({ example: "Lovelace" })
  lastName: string;

  @Expose()
  @ApiProperty({ example: "ada.lovelace" })
  username: string;

  @Expose()
  @ApiProperty({ nullable: true, example: null })
  profileImage: string | null;

  @Expose()
  @ApiProperty({ enum: Gender, example: Gender.female })
  gender: Gender;

  @Expose()
  @ApiProperty({ example: "1990-12-10" })
  birthDate: string;

  @Expose()
  @ApiProperty({ example: "+998901234567" })
  phoneNumber: string;
}
