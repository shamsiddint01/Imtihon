import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { ThesaurusRelationType } from "../../../core/database/enums";

export class CreateLanguageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @ApiProperty({ example: "English" })
  title: string;

  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @ApiProperty({ example: "English" })
  nativeTitle: string;

  @IsString()
  @MinLength(1)
  @MaxLength(8)
  @ApiProperty({ example: "en" })
  shortCode: string;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({ default: false, example: false })
  isRtl?: boolean;
}

export class UpdateLanguageDto extends PartialType(CreateLanguageDto) {}

export class CreatePartOfSpeechDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  languageId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @ApiProperty({ example: "Noun" })
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  @ApiPropertyOptional({ nullable: true, example: "n." })
  shortTitle?: string | null;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    nullable: true,
    example: "A word naming a person or thing.",
  })
  description?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdatePartOfSpeechDto extends PartialType(CreatePartOfSpeechDto) {}

export class CreateRelationRuleDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  languageId: number;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  sourcePartOfSpeechId: number;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  targetPartOfSpeechId: number;

  @IsEnum(ThesaurusRelationType)
  @ApiProperty({
    enum: ThesaurusRelationType,
    example: ThesaurusRelationType.synonym,
  })
  relationType: ThesaurusRelationType;
}

export class UpdateRelationRuleDto extends PartialType(CreateRelationRuleDto) {}

export class CreatePronunciationCategoryDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  languageId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty({ example: "US pronunciation" })
  title: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    nullable: true,
    example: "General American pronunciation.",
  })
  description?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdatePronunciationCategoryDto extends PartialType(
  CreatePronunciationCategoryDto,
) {}

export class CreatePropertyCategoryDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  languageId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @ApiProperty({ example: "Number" })
  title: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ nullable: true, example: "Grammatical number." })
  description?: string | null;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({ default: false, example: false })
  isMutuallyExclusive?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdatePropertyCategoryDto extends PartialType(
  CreatePropertyCategoryDto,
) {}

export class CreatePropertyDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  categoryId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @ApiProperty({ example: "plural" })
  value: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ nullable: true, example: "Plural form." })
  description?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdatePropertyDto extends PartialType(CreatePropertyDto) {}

export class CreateDomainDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  languageId: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ nullable: true, example: null })
  parentId?: number | null;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty({ example: "Science" })
  title: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ nullable: true, example: "Scientific vocabulary." })
  description?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdateDomainDto extends PartialType(CreateDomainDto) {}

export class PosPropertyCategoryDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  partOfSpeechId: number;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  propertyCategoryId: number;
}
