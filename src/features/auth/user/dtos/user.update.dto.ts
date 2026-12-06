import { ApiPropertyOptional } from "@nestjs/swagger";
import { Gender } from "../../../../core/database/enums";
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class UserUpdateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @IsOptional()
  @ApiPropertyOptional({ example: "Ada" })
  firstName?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @IsOptional()
  @ApiPropertyOptional({ example: "Lovelace" })
  lastName?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @IsOptional()
  @ApiPropertyOptional({ example: "ada.lovelace" })
  username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  @ApiPropertyOptional({ nullable: true, example: null })
  profileImage?: string | null;

  @IsOptional()
  @IsEnum(Gender)
  @ApiPropertyOptional({ enum: Gender, example: Gender.female })
  gender?: Gender;

  @IsOptional()
  @IsDateString()
  @ApiPropertyOptional({ example: "1990-12-10" })
  birthDate?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @IsOptional()
  @ApiPropertyOptional({ example: "UpdatedPassword123!" })
  password?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  @ApiPropertyOptional({ example: "+998901234567" })
  phoneNumber?: string;
}
