import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { LearningStatus } from "../../../core/database/enums";

export class SaveProgressDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  wordId: number;

  @IsOptional()
  @IsEnum(LearningStatus)
  @ApiPropertyOptional({
    enum: LearningStatus,
    example: LearningStatus.learning,
  })
  status?: LearningStatus;
}

export class UpdateProgressDto {
  @IsEnum(LearningStatus)
  @ApiProperty({ enum: LearningStatus, example: LearningStatus.mastered })
  status: LearningStatus;
}

export class CreateWordListCategoryDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  dictionaryId: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ nullable: true, example: null })
  parentId?: number | null;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty({ example: "Weekly words" })
  title: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    nullable: true,
    example: "Words to review this week.",
  })
  description?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdateWordListCategoryDto extends PartialType(
  CreateWordListCategoryDto,
) {}

export class CreateWordListDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  categoryId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty({ example: "Week 1" })
  title: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ nullable: true, example: null })
  description?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdateWordListDto extends PartialType(CreateWordListDto) {}

export class AddWordListItemDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 42 })
  wordId: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdateWordListItemDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 2 })
  position: number;
}
