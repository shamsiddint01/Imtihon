import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from "@nestjs/common";
import { Requires } from "../../core/decorators/requires.decorator";
import { Domain } from "./entities/domain.entity";
import { Language } from "./entities/language.entity";
import { PartOfSpeech } from "./entities/part-of-speech.entity";
import { PosPropertyCategory } from "./entities/pos-property-category.entity";
import { PronunciationCategory } from "./entities/pronunciation-category.entity";
import { Property } from "./entities/property.entity";
import { PropertyCategory } from "./entities/property-category.entity";
import { RelationRule } from "./entities/relation-rule.entity";
import {
  CreateDomainDto,
  CreateLanguageDto,
  CreatePartOfSpeechDto,
  CreatePronunciationCategoryDto,
  CreatePropertyCategoryDto,
  CreatePropertyDto,
  CreateRelationRuleDto,
  PosPropertyCategoryDto,
  UpdateDomainDto,
  UpdateLanguageDto,
  UpdatePartOfSpeechDto,
  UpdatePronunciationCategoryDto,
  UpdatePropertyCategoryDto,
  UpdatePropertyDto,
  UpdateRelationRuleDto,
} from "./dtos/language.dto";
import { LanguageService } from "./language.service";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

@Controller("v1")
@ApiTags("Language")
@ApiBearerAuth("bearer")
@ApiBadRequestResponse({ description: "So‘rov ma’lumotlari noto‘g‘ri." })
@ApiUnauthorizedResponse({ description: "Kirish tokeni yo‘q yoki noto‘g‘ri." })
@ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
export class LanguageController {
  constructor(private readonly service: LanguageService) {}

  @Post("languages")
  @Requires("language:create")
  @ApiOperation({ summary: "Til yaratish" })
  @ApiCreatedResponse({ description: "Til yaratildi." })
  createLanguage(@Body() dto: CreateLanguageDto) {
    return this.service.create(Language, dto);
  }

  @Get("languages")
  @Requires("language:get-all")
  @ApiOperation({ summary: "Barcha tillarni olish" })
  @ApiOkResponse({ description: "Tillar ro‘yxati." })
  listLanguages() {
    return this.service.list(Language);
  }

  @Get("languages/:id")
  @Requires("language:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha tilni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Til ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Til topilmadi." })
  getLanguage(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Language, id, "Language");
  }

  @Patch("languages/:id")
  @Requires("language:update")
  @ApiOperation({ summary: "Til ma’lumotlarini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Til yangilandi." })
  @ApiNotFoundResponse({ description: "Til topilmadi." })
  updateLanguage(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateLanguageDto,
  ) {
    return this.service.update(Language, id, dto, "Language");
  }

  @Delete("languages/:id")
  @Requires("language:delete")
  @ApiOperation({ summary: "Tilni o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Til o‘chirildi." })
  deleteLanguage(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Language, id, "Language");
  }

  @Post("parts-of-speech")
  @Requires("part-of-speech:create")
  @ApiOperation({ summary: "So‘z turkumini yaratish" })
  @ApiCreatedResponse({ description: "So‘z turkumi yaratildi." })
  createPartOfSpeech(@Body() dto: CreatePartOfSpeechDto) {
    return this.service.create(PartOfSpeech, dto);
  }

  @Get("parts-of-speech")
  @Requires("part-of-speech:get-all")
  @ApiOperation({ summary: "Barcha so‘z turkumlarini olish" })
  @ApiOkResponse({ description: "So‘z turkumlari ro‘yxati." })
  listPartsOfSpeech() {
    return this.service.list(PartOfSpeech);
  }

  @Get("parts-of-speech/:id")
  @Requires("part-of-speech:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha so‘z turkumini olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z turkumi ma’lumotlari." })
  @ApiNotFoundResponse({ description: "So‘z turkumi topilmadi." })
  getPartOfSpeech(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(PartOfSpeech, id, "Part of speech");
  }

  @Patch("parts-of-speech/:id")
  @Requires("part-of-speech:update")
  @ApiOperation({ summary: "So‘z turkumini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z turkumi yangilandi." })
  @ApiNotFoundResponse({ description: "So‘z turkumi topilmadi." })
  updatePartOfSpeech(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdatePartOfSpeechDto,
  ) {
    return this.service.update(PartOfSpeech, id, dto, "Part of speech");
  }

  @Delete("parts-of-speech/:id")
  @Requires("part-of-speech:delete")
  @ApiOperation({ summary: "So‘z turkumini o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z turkumi o‘chirildi." })
  deletePartOfSpeech(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(PartOfSpeech, id, "Part of speech");
  }

  @Post("relation-rules")
  @Requires("relation-rule:create")
  @ApiOperation({ summary: "Aloqa qoidasini yaratish" })
  @ApiCreatedResponse({ description: "Aloqa qoidasi yaratildi." })
  createRelationRule(@Body() dto: CreateRelationRuleDto) {
    return this.service.create(RelationRule, dto);
  }

  @Get("relation-rules")
  @Requires("relation-rule:get-all")
  @ApiOperation({ summary: "Aloqa qoidalarini olish" })
  @ApiOkResponse({ description: "Aloqa qoidalari ro‘yxati." })
  listRelationRules() {
    return this.service.list(RelationRule);
  }

  @Get("relation-rules/:id")
  @Requires("relation-rule:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha aloqa qoidasini olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Aloqa qoidasi ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Aloqa qoidasi topilmadi." })
  getRelationRule(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(RelationRule, id, "Relation rule");
  }

  @Patch("relation-rules/:id")
  @Requires("relation-rule:update")
  @ApiOperation({ summary: "Aloqa qoidasini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Aloqa qoidasi yangilandi." })
  @ApiNotFoundResponse({ description: "Aloqa qoidasi topilmadi." })
  updateRelationRule(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateRelationRuleDto,
  ) {
    return this.service.update(RelationRule, id, dto, "Relation rule");
  }

  @Delete("relation-rules/:id")
  @Requires("relation-rule:delete")
  @ApiOperation({ summary: "Aloqa qoidasini o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Aloqa qoidasi o‘chirildi." })
  deleteRelationRule(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(RelationRule, id, "Relation rule");
  }

  @Post("pronunciation-categories")
  @Requires("pronunciation-category:create")
  @ApiOperation({ summary: "Talaffuz turkumini yaratish" })
  @ApiCreatedResponse({ description: "Talaffuz turkumi yaratildi." })
  createPronunciationCategory(@Body() dto: CreatePronunciationCategoryDto) {
    return this.service.create(PronunciationCategory, dto);
  }

  @Get("pronunciation-categories")
  @Requires("pronunciation-category:get-all")
  @ApiOperation({ summary: "Talaffuz turkumlarini olish" })
  @ApiOkResponse({ description: "Talaffuz turkumlari ro‘yxati." })
  listPronunciationCategories() {
    return this.service.list(PronunciationCategory);
  }

  @Get("pronunciation-categories/:id")
  @Requires("pronunciation-category:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha talaffuz turkumini olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Talaffuz turkumi ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Talaffuz turkumi topilmadi." })
  getPronunciationCategory(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(
      PronunciationCategory,
      id,
      "Pronunciation category",
    );
  }

  @Patch("pronunciation-categories/:id")
  @Requires("pronunciation-category:update")
  @ApiOperation({ summary: "Talaffuz turkumini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Talaffuz turkumi yangilandi." })
  @ApiNotFoundResponse({ description: "Talaffuz turkumi topilmadi." })
  updatePronunciationCategory(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdatePronunciationCategoryDto,
  ) {
    return this.service.update(
      PronunciationCategory,
      id,
      dto,
      "Pronunciation category",
    );
  }

  @Delete("pronunciation-categories/:id")
  @Requires("pronunciation-category:delete")
  @ApiOperation({ summary: "Talaffuz turkumini o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Talaffuz turkumi o‘chirildi." })
  deletePronunciationCategory(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(
      PronunciationCategory,
      id,
      "Pronunciation category",
    );
  }

  @Post("property-categories")
  @Requires("property-category:create")
  @ApiOperation({ summary: "Xususiyat turkumini yaratish" })
  @ApiCreatedResponse({ description: "Xususiyat turkumi yaratildi." })
  createPropertyCategory(@Body() dto: CreatePropertyCategoryDto) {
    return this.service.create(PropertyCategory, dto);
  }

  @Get("property-categories")
  @Requires("property-category:get-all")
  @ApiOperation({ summary: "Xususiyat turkumlarini olish" })
  @ApiOkResponse({ description: "Xususiyat turkumlari ro‘yxati." })
  listPropertyCategories() {
    return this.service.list(PropertyCategory);
  }

  @Get("property-categories/:id")
  @Requires("property-category:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha xususiyat turkumini olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Xususiyat turkumi ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Xususiyat turkumi topilmadi." })
  getPropertyCategory(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(PropertyCategory, id, "Property category");
  }

  @Patch("property-categories/:id")
  @Requires("property-category:update")
  @ApiOperation({ summary: "Xususiyat turkumini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Xususiyat turkumi yangilandi." })
  @ApiNotFoundResponse({ description: "Xususiyat turkumi topilmadi." })
  updatePropertyCategory(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdatePropertyCategoryDto,
  ) {
    return this.service.update(PropertyCategory, id, dto, "Property category");
  }

  @Delete("property-categories/:id")
  @Requires("property-category:delete")
  @ApiOperation({ summary: "Xususiyat turkumini o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Xususiyat turkumi o‘chirildi." })
  deletePropertyCategory(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(PropertyCategory, id, "Property category");
  }

  @Post("properties")
  @Requires("property:create")
  @ApiOperation({ summary: "Xususiyat yaratish" })
  @ApiCreatedResponse({ description: "Xususiyat yaratildi." })
  createProperty(@Body() dto: CreatePropertyDto) {
    return this.service.create(Property, dto);
  }

  @Get("properties")
  @Requires("property:get-all")
  @ApiOperation({ summary: "Barcha xususiyatlarni olish" })
  @ApiOkResponse({ description: "Xususiyatlar ro‘yxati." })
  listProperties() {
    return this.service.list(Property);
  }

  @Get("properties/:id")
  @Requires("property:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha xususiyatni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Xususiyat ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Xususiyat topilmadi." })
  getProperty(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Property, id, "Property");
  }

  @Patch("properties/:id")
  @Requires("property:update")
  @ApiOperation({ summary: "Xususiyatni yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Xususiyat yangilandi." })
  @ApiNotFoundResponse({ description: "Xususiyat topilmadi." })
  updateProperty(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdatePropertyDto,
  ) {
    return this.service.update(Property, id, dto, "Property");
  }

  @Delete("properties/:id")
  @Requires("property:delete")
  @ApiOperation({ summary: "Xususiyatni o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Xususiyat o‘chirildi." })
  deleteProperty(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Property, id, "Property");
  }

  @Post("domains")
  @Requires("domain:create")
  @ApiOperation({ summary: "Soha yaratish" })
  @ApiCreatedResponse({ description: "Soha yaratildi." })
  createDomain(@Body() dto: CreateDomainDto) {
    return this.service.create(Domain, dto);
  }

  @Get("domains")
  @Requires("domain:get-all")
  @ApiOperation({ summary: "Barcha sohalarni olish" })
  @ApiOkResponse({ description: "Sohalar ro‘yxati." })
  listDomains() {
    return this.service.list(Domain);
  }

  @Get("domains/:id")
  @Requires("domain:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha sohani olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Soha ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Soha topilmadi." })
  getDomain(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Domain, id, "Domain");
  }

  @Patch("domains/:id")
  @Requires("domain:update")
  @ApiOperation({ summary: "Soha ma’lumotlarini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Soha yangilandi." })
  @ApiNotFoundResponse({ description: "Soha topilmadi." })
  updateDomain(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateDomainDto,
  ) {
    return this.service.update(Domain, id, dto, "Domain");
  }

  @Delete("domains/:id")
  @Requires("domain:delete")
  @ApiOperation({ summary: "Sohani o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Soha o‘chirildi." })
  deleteDomain(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Domain, id, "Domain");
  }

  @Post("pos-property-categories")
  @Requires("pos-property-category:create")
  @ApiOperation({ summary: "So‘z turkumiga xususiyat turkumini biriktirish" })
  @ApiCreatedResponse({ description: "Bog‘lanish yaratildi." })
  addPosPropertyCategory(@Body() dto: PosPropertyCategoryDto) {
    return this.service.addPosPropertyCategory(
      dto.partOfSpeechId,
      dto.propertyCategoryId,
    );
  }

  @Get("pos-property-categories")
  @Requires("pos-property-category:get-all")
  @ApiOperation({
    summary: "So‘z turkumi va xususiyat turkumi bog‘lanishlarini olish",
  })
  @ApiOkResponse({ description: "Bog‘lanishlar ro‘yxati." })
  listPosPropertyCategories() {
    return this.service.list(PosPropertyCategory);
  }

  @Delete("pos-property-categories/:partOfSpeechId/:propertyCategoryId")
  @Requires("pos-property-category:delete")
  @ApiOperation({
    summary: "So‘z turkumi va xususiyat turkumi bog‘lanishini o‘chirish",
  })
  @ApiParam({ name: "partOfSpeechId", type: Number, example: 1 })
  @ApiParam({ name: "propertyCategoryId", type: Number, example: 1 })
  @ApiOkResponse({ description: "Bog‘lanish o‘chirildi." })
  removePosPropertyCategory(
    @Param("partOfSpeechId", ParseIntPipe) partOfSpeechId: number,
    @Param("propertyCategoryId", ParseIntPipe) propertyCategoryId: number,
  ) {
    return this.service.removePosPropertyCategory(
      partOfSpeechId,
      propertyCategoryId,
    );
  }
}
