import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Post,
} from "@nestjs/common";
import { ThesaurusRelationType } from "../../core/database/enums";
import { Requires } from "../../core/decorators/requires.decorator";
import { Collocation } from "./entities/collocation.entity";
import { Dictionary } from "./entities/dictionary.entity";
import { Example } from "./entities/example.entity";
import { Meaning } from "./entities/meaning.entity";
import { MeaningDomain } from "./entities/meaning-domain.entity";
import { MeaningProperty } from "./entities/meaning-property.entity";
import { MeaningRelation } from "./entities/meaning-relation.entity";
import { Pronunciation } from "./entities/pronunciation.entity";
import { Translation } from "./entities/translation.entity";
import { Word } from "./entities/word.entity";
import {
  CreateCollocationDto,
  CreateDictionaryDto,
  CreateExampleDto,
  CreateMeaningDto,
  CreatePronunciationDto,
  CreateTranslationDto,
  CreateWordDto,
  MeaningDomainDto,
  MeaningPropertyDto,
  MeaningRelationDto,
  UpdateCollocationDto,
  UpdateDictionaryDto,
  UpdateExampleDto,
  UpdateMeaningDto,
  UpdatePronunciationDto,
  UpdateTranslationDto,
  UpdateWordDto,
} from "./dtos/dictionary.dto";
import { DictionaryService } from "./dictionary.service";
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
@ApiTags("Dictionary")
@ApiBearerAuth("bearer")
@ApiBadRequestResponse({ description: "So‘rov ma’lumotlari noto‘g‘ri." })
@ApiUnauthorizedResponse({ description: "Kirish tokeni yo‘q yoki noto‘g‘ri." })
@ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
export class DictionaryController {
  constructor(private readonly service: DictionaryService) {}

  @Post("dictionaries")
  @Requires("dictionary:create")
  @ApiOperation({ summary: "Lug‘at yaratish" })
  @ApiCreatedResponse({ description: "Lug‘at yaratildi." })
  createDictionary(@Body() dto: CreateDictionaryDto) {
    return this.service.create(Dictionary, dto);
  }

  @Get("dictionaries")
  @Requires("dictionary:get-all")
  @ApiOperation({ summary: "Barcha lug‘atlarni olish" })
  @ApiOkResponse({ description: "Lug‘atlar ro‘yxati." })
  listDictionaries() {
    return this.service.list(Dictionary);
  }

  @Get("dictionaries/:id")
  @Requires("dictionary:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha lug‘atni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Lug‘at ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Lug‘at topilmadi." })
  getDictionary(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Dictionary, id, "Dictionary");
  }

  @Patch("dictionaries/:id")
  @Requires("dictionary:update")
  @ApiOperation({ summary: "Lug‘at ma’lumotlarini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Lug‘at yangilandi." })
  @ApiNotFoundResponse({ description: "Lug‘at topilmadi." })
  updateDictionary(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateDictionaryDto,
  ) {
    return this.service.update(Dictionary, id, dto, "Dictionary");
  }

  @Delete("dictionaries/:id")
  @Requires("dictionary:delete")
  @ApiOperation({ summary: "Lug‘atni o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Lug‘at o‘chirildi." })
  deleteDictionary(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Dictionary, id, "Dictionary");
  }

  @Post("words")
  @Requires("word:create")
  @ApiOperation({ summary: "So‘z yaratish" })
  @ApiCreatedResponse({ description: "So‘z yaratildi." })
  createWord(@Body() dto: CreateWordDto) {
    return this.service.createWord(dto);
  }

  @Get("words")
  @Requires("word:get-all")
  @ApiOperation({ summary: "Barcha so‘zlarni olish" })
  @ApiOkResponse({ description: "So‘zlar ro‘yxati." })
  listWords() {
    return this.service.list(Word);
  }

  @Get("words/:id")
  @Requires("word:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha so‘zni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z ma’lumotlari." })
  @ApiNotFoundResponse({ description: "So‘z topilmadi." })
  getWord(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Word, id, "Word");
  }

  @Patch("words/:id")
  @Requires("word:update")
  @ApiOperation({ summary: "So‘z ma’lumotlarini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z yangilandi." })
  @ApiNotFoundResponse({ description: "So‘z topilmadi." })
  updateWord(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateWordDto,
  ) {
    return this.service.updateWord(id, dto);
  }

  @Delete("words/:id")
  @Requires("word:delete")
  @ApiOperation({ summary: "So‘zni o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z o‘chirildi." })
  deleteWord(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Word, id, "Word");
  }

  @Post("pronunciations")
  @Requires("pronunciation:create")
  @ApiOperation({ summary: "Talaffuz yaratish" })
  @ApiCreatedResponse({ description: "Talaffuz yaratildi." })
  createPronunciation(@Body() dto: CreatePronunciationDto) {
    return this.service.create(Pronunciation, dto);
  }

  @Get("pronunciations")
  @Requires("pronunciation:get-all")
  @ApiOperation({ summary: "Talaffuzlarni olish" })
  @ApiOkResponse({ description: "Talaffuzlar ro‘yxati." })
  listPronunciations() {
    return this.service.list(Pronunciation);
  }

  @Get("pronunciations/:id")
  @Requires("pronunciation:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha talaffuzni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Talaffuz ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Talaffuz topilmadi." })
  getPronunciation(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Pronunciation, id, "Pronunciation");
  }

  @Patch("pronunciations/:id")
  @Requires("pronunciation:update")
  @ApiOperation({ summary: "Talaffuzni yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Talaffuz yangilandi." })
  @ApiNotFoundResponse({ description: "Talaffuz topilmadi." })
  updatePronunciation(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdatePronunciationDto,
  ) {
    return this.service.update(Pronunciation, id, dto, "Pronunciation");
  }

  @Delete("pronunciations/:id")
  @Requires("pronunciation:delete")
  @ApiOperation({ summary: "Talaffuzni o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Talaffuz o‘chirildi." })
  deletePronunciation(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Pronunciation, id, "Pronunciation");
  }

  @Post("meanings")
  @Requires("meaning:create")
  @ApiOperation({ summary: "Ma’noni yaratish" })
  @ApiCreatedResponse({ description: "Ma’no yaratildi." })
  createMeaning(@Body() dto: CreateMeaningDto) {
    return this.service.createMeaning(dto);
  }

  @Get("meanings")
  @Requires("meaning:get-all")
  @ApiOperation({ summary: "Barcha ma’nolarni olish" })
  @ApiOkResponse({ description: "Ma’nolar ro‘yxati." })
  listMeanings() {
    return this.service.list(Meaning);
  }

  @Get("meanings/:id")
  @Requires("meaning:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha ma’noni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Ma’no ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Ma’no topilmadi." })
  getMeaning(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Meaning, id, "Meaning");
  }

  @Patch("meanings/:id")
  @Requires("meaning:update")
  @ApiOperation({ summary: "Ma’noni yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Ma’no yangilandi." })
  @ApiNotFoundResponse({ description: "Ma’no topilmadi." })
  updateMeaning(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateMeaningDto,
  ) {
    return this.service.updateMeaning(id, dto);
  }

  @Delete("meanings/:id")
  @Requires("meaning:delete")
  @ApiOperation({ summary: "Ma’noni o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Ma’no o‘chirildi." })
  deleteMeaning(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Meaning, id, "Meaning");
  }

  @Post("examples")
  @Requires("example:create")
  @ApiOperation({ summary: "Misol yaratish" })
  @ApiCreatedResponse({ description: "Misol yaratildi." })
  createExample(@Body() dto: CreateExampleDto) {
    return this.service.create(Example, dto);
  }

  @Get("examples")
  @Requires("example:get-all")
  @ApiOperation({ summary: "Barcha misollarni olish" })
  @ApiOkResponse({ description: "Misollar ro‘yxati." })
  listExamples() {
    return this.service.list(Example);
  }

  @Get("examples/:id")
  @Requires("example:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha misolni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Misol ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Misol topilmadi." })
  getExample(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Example, id, "Example");
  }

  @Patch("examples/:id")
  @Requires("example:update")
  @ApiOperation({ summary: "Misolni yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Misol yangilandi." })
  @ApiNotFoundResponse({ description: "Misol topilmadi." })
  updateExample(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateExampleDto,
  ) {
    return this.service.update(Example, id, dto, "Example");
  }

  @Delete("examples/:id")
  @Requires("example:delete")
  @ApiOperation({ summary: "Misolni o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Misol o‘chirildi." })
  deleteExample(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Example, id, "Example");
  }

  @Post("translations")
  @Requires("translation:create")
  @ApiOperation({ summary: "Tarjima yaratish" })
  @ApiCreatedResponse({ description: "Tarjima yaratildi." })
  createTranslation(@Body() dto: CreateTranslationDto) {
    return this.service.createTranslation(dto);
  }

  @Get("translations")
  @Requires("translation:get-all")
  @ApiOperation({ summary: "Tarjimalarni olish" })
  @ApiOkResponse({ description: "Tarjimalar ro‘yxati." })
  listTranslations() {
    return this.service.list(Translation);
  }

  @Get("translations/:id")
  @Requires("translation:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha tarjimani olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Tarjima ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Tarjima topilmadi." })
  getTranslation(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Translation, id, "Translation");
  }

  @Patch("translations/:id")
  @Requires("translation:update")
  @ApiOperation({ summary: "Tarjimani yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Tarjima yangilandi." })
  @ApiNotFoundResponse({ description: "Tarjima topilmadi." })
  updateTranslation(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateTranslationDto,
  ) {
    return this.service.updateTranslation(id, dto);
  }

  @Delete("translations/:id")
  @Requires("translation:delete")
  @ApiOperation({ summary: "Tarjimani o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Tarjima o‘chirildi." })
  deleteTranslation(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Translation, id, "Translation");
  }

  @Post("collocations")
  @Requires("collocation:create")
  @ApiOperation({ summary: "Birlik qo‘llanishini yaratish" })
  @ApiCreatedResponse({ description: "Birlik qo‘llanishi yaratildi." })
  createCollocation(@Body() dto: CreateCollocationDto) {
    return this.service.createCollocation(dto);
  }

  @Get("collocations")
  @Requires("collocation:get-all")
  @ApiOperation({ summary: "Birlik qo‘llanishlarini olish" })
  @ApiOkResponse({ description: "Birlik qo‘llanishlari ro‘yxati." })
  listCollocations() {
    return this.service.list(Collocation);
  }

  @Get("collocations/:id")
  @Requires("collocation:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha birlik qo‘llanishini olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Birlik qo‘llanishi ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Birlik qo‘llanishi topilmadi." })
  getCollocation(@Param("id", ParseIntPipe) id: number) {
    return this.service.get(Collocation, id, "Collocation");
  }

  @Patch("collocations/:id")
  @Requires("collocation:update")
  @ApiOperation({ summary: "Birlik qo‘llanishini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Birlik qo‘llanishi yangilandi." })
  @ApiNotFoundResponse({ description: "Birlik qo‘llanishi topilmadi." })
  updateCollocation(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateCollocationDto,
  ) {
    return this.service.updateCollocation(id, dto);
  }

  @Delete("collocations/:id")
  @Requires("collocation:delete")
  @ApiOperation({ summary: "Birlik qo‘llanishini o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Birlik qo‘llanishi o‘chirildi." })
  deleteCollocation(@Param("id", ParseIntPipe) id: number) {
    return this.service.delete(Collocation, id, "Collocation");
  }

  @Post("meanings/:meaningId/domains")
  @Requires("meaning-domain:create")
  @ApiOperation({ summary: "Ma’noga sohani biriktirish" })
  @ApiParam({ name: "meaningId", type: Number, example: 1 })
  @ApiCreatedResponse({ description: "Soha ma’noga biriktirildi." })
  addMeaningDomain(
    @Param("meaningId", ParseIntPipe) meaningId: number,
    @Body() dto: MeaningDomainDto,
  ) {
    return this.service.addMeaningDomain(meaningId, dto.domainId);
  }

  @Get("meaning-domains")
  @Requires("meaning-domain:get-all")
  @ApiOperation({ summary: "Ma’no va soha bog‘lanishlarini olish" })
  @ApiOkResponse({ description: "Bog‘lanishlar ro‘yxati." })
  listMeaningDomains() {
    return this.service.list(MeaningDomain);
  }

  @Delete("meanings/:meaningId/domains/:domainId")
  @Requires("meaning-domain:delete")
  @ApiOperation({ summary: "Ma’nodan sohani olib tashlash" })
  @ApiParam({ name: "meaningId", type: Number, example: 1 })
  @ApiParam({ name: "domainId", type: Number, example: 1 })
  @ApiOkResponse({ description: "Soha ma’nodan olib tashlandi." })
  @ApiNotFoundResponse({ description: "Bog‘lanish topilmadi." })
  removeMeaningDomain(
    @Param("meaningId", ParseIntPipe) meaningId: number,
    @Param("domainId", ParseIntPipe) domainId: number,
  ) {
    return this.service.removeLink(
      MeaningDomain,
      { meaningId, domainId },
      "Meaning domain link does not exist.",
    );
  }

  @Post("meanings/:meaningId/properties")
  @Requires("meaning-property:create")
  @ApiOperation({ summary: "Ma’noga xususiyat biriktirish" })
  @ApiParam({ name: "meaningId", type: Number, example: 1 })
  @ApiCreatedResponse({ description: "Xususiyat ma’noga biriktirildi." })
  addMeaningProperty(
    @Param("meaningId", ParseIntPipe) meaningId: number,
    @Body() dto: MeaningPropertyDto,
  ) {
    return this.service.addMeaningProperty(meaningId, dto.propertyId);
  }

  @Get("meaning-properties")
  @Requires("meaning-property:get-all")
  @ApiOperation({ summary: "Ma’no va xususiyat bog‘lanishlarini olish" })
  @ApiOkResponse({ description: "Bog‘lanishlar ro‘yxati." })
  listMeaningProperties() {
    return this.service.list(MeaningProperty);
  }

  @Delete("meanings/:meaningId/properties/:propertyId")
  @Requires("meaning-property:delete")
  @ApiOperation({ summary: "Ma’nodan xususiyatni olib tashlash" })
  @ApiParam({ name: "meaningId", type: Number, example: 1 })
  @ApiParam({ name: "propertyId", type: Number, example: 1 })
  @ApiOkResponse({ description: "Xususiyat ma’nodan olib tashlandi." })
  @ApiNotFoundResponse({ description: "Bog‘lanish topilmadi." })
  removeMeaningProperty(
    @Param("meaningId", ParseIntPipe) meaningId: number,
    @Param("propertyId", ParseIntPipe) propertyId: number,
  ) {
    return this.service.removeLink(
      MeaningProperty,
      { meaningId, propertyId },
      "Meaning property link does not exist.",
    );
  }

  @Post("meanings/:meaningId/relations")
  @Requires("meaning-relation:create")
  @ApiOperation({ summary: "Ma’nolar o‘rtasida aloqa yaratish" })
  @ApiParam({ name: "meaningId", type: Number, example: 1 })
  @ApiCreatedResponse({ description: "Ma’nolar orasidagi aloqa yaratildi." })
  addMeaningRelation(
    @Param("meaningId", ParseIntPipe) meaningId: number,
    @Body() dto: MeaningRelationDto,
  ) {
    return this.service.addMeaningRelation(
      meaningId,
      dto.targetMeaningId,
      dto.relationType,
    );
  }

  @Get("meaning-relations")
  @Requires("meaning-relation:get-all")
  @ApiOperation({ summary: "Ma’nolar orasidagi aloqalarni olish" })
  @ApiOkResponse({ description: "Ma’no aloqalari ro‘yxati." })
  listMeaningRelations() {
    return this.service.list(MeaningRelation);
  }

  @Delete("meanings/:meaningId/relations/:targetMeaningId/:relationType")
  @Requires("meaning-relation:delete")
  @ApiOperation({ summary: "Ma’nolar orasidagi aloqani o‘chirish" })
  @ApiParam({ name: "meaningId", type: Number, example: 1 })
  @ApiParam({ name: "targetMeaningId", type: Number, example: 2 })
  @ApiParam({
    name: "relationType",
    enum: ThesaurusRelationType,
    example: ThesaurusRelationType.synonym,
  })
  @ApiOkResponse({ description: "Ma’no aloqasi o‘chirildi." })
  @ApiNotFoundResponse({ description: "Ma’no aloqasi topilmadi." })
  removeMeaningRelation(
    @Param("meaningId", ParseIntPipe) meaningId: number,
    @Param("targetMeaningId", ParseIntPipe) targetMeaningId: number,
    @Param("relationType", new ParseEnumPipe(ThesaurusRelationType))
    relationType: ThesaurusRelationType,
  ) {
    return this.service.removeLink(
      MeaningRelation,
      { sourceMeaningId: meaningId, targetMeaningId, relationType },
      "Meaning relation does not exist.",
    );
  }
}
