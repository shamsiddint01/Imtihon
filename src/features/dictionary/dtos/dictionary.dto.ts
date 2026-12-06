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
import { CefrLevel, ThesaurusRelationType } from "../../../core/database/enums";

export class CreateDictionaryDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty({ example: "English-Uzbek Dictionary" })
  title: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    nullable: true,
    example: "A dictionary for learners.",
  })
  description?: string | null;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  sourceLanguageId: number;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 2 })
  targetLanguageId: number;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({ default: false, example: true })
  isActive?: boolean;
}

export class UpdateDictionaryDto extends PartialType(CreateDictionaryDto) {}

export class CreateWordDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  dictionaryId: number;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  partOfSpeechId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty({ example: "book" })
  value: string;
}

export class UpdateWordDto extends PartialType(CreateWordDto) {}

export class CreatePronunciationDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  wordId: number;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  categoryId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  @ApiProperty({ example: "bʊk" })
  value: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  @ApiPropertyOptional({ nullable: true, example: null })
  audio?: string | null;
}

export class UpdatePronunciationDto extends PartialType(
  CreatePronunciationDto,
) {}

export class CreateMeaningDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  wordId: number;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  @ApiPropertyOptional({ nullable: true, example: null })
  shortValue?: string | null;

  @IsString()
  @MinLength(1)
  @ApiProperty({ example: "A bound set of pages." })
  value: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ nullable: true, example: "A book." })
  notes?: string | null;

  @IsOptional()
  @IsEnum(CefrLevel)
  @ApiPropertyOptional({
    enum: CefrLevel,
    nullable: true,
    example: CefrLevel.a1,
  })
  cefrLevel?: CefrLevel | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdateMeaningDto extends PartialType(CreateMeaningDto) {}

export class CreateExampleDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  meaningId: number;

  @IsString()
  @MinLength(1)
  @ApiProperty({ example: "A book on the table." })
  value: string;

  @IsString()
  @MinLength(1)
  @ApiProperty({ example: "literal" })
  usage: string;
}

export class UpdateExampleDto extends PartialType(CreateExampleDto) {}

export class CreateTranslationDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  dictionaryId: number;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  wordId: number;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  meaningId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(512)
  @ApiProperty({ example: "kitob" })
  value: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ nullable: true, example: null })
  notes?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdateTranslationDto extends PartialType(CreateTranslationDto) {}

export class CreateCollocationDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  meaningId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(256)
  @ApiProperty({ example: "make a decision" })
  value: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ nullable: true, example: "Common phrase." })
  notes?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1, example: 1 })
  position?: number;
}

export class UpdateCollocationDto extends PartialType(CreateCollocationDto) {}

export class MeaningDomainDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  domainId: number;
}

export class MeaningPropertyDto {
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1 })
  propertyId: number;
}

export class MeaningRelationDto {
  @IsInt()
  @Min(1)
  @ApiProperty({
    enum: ThesaurusRelationType,
    example: ThesaurusRelationType.synonym,
  })
  targetMeaningId: number;

  @IsEnum(ThesaurusRelationType)
  @ApiProperty({ enum: ThesaurusRelationType })
  relationType: ThesaurusRelationType;
}
