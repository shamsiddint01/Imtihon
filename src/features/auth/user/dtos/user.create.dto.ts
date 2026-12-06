import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Gender } from "../../../../core/database/enums";
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class UserCreateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @ApiProperty({ example: "Ada" })
  firstName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @ApiProperty({ example: "Lovelace" })
  lastName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @ApiProperty({ example: "ada.lovelace" })
  username: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  @ApiPropertyOptional({ nullable: true, example: null })
  profileImage?: string | null;

  @IsEnum(Gender)
  @ApiProperty({ enum: Gender, example: Gender.female })
  gender: Gender;

  @IsDateString()
  @ApiProperty({ example: "1990-12-10" })
  birthDate: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty({ example: "ExamplePassword123!" })
  password: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @ApiProperty({ example: "+998901234567" })
  phoneNumber: string;
}
