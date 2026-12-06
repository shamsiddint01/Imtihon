import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
} from "@nestjs/common";
import { Request } from "express";
import { Requires } from "../../core/decorators/requires.decorator";
import {
  AddWordListItemDto,
  CreateWordListCategoryDto,
  CreateWordListDto,
  SaveProgressDto,
  UpdateProgressDto,
  UpdateWordListCategoryDto,
  UpdateWordListDto,
  UpdateWordListItemDto,
} from "./dtos/learning.dto";
import { LearningService } from "./learning.service";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

type AuthenticatedRequest = Request & { user: { id: number } };

@Controller("v1")
@ApiTags("Learning")
@ApiBearerAuth("bearer")
@ApiBadRequestResponse({ description: "So‘rov ma’lumotlari noto‘g‘ri." })
@ApiUnauthorizedResponse({ description: "Kirish tokeni yo‘q yoki noto‘g‘ri." })
@ApiForbiddenResponse({ description: "Amalni bajarish uchun ruxsat yo‘q." })
export class LearningController {
  constructor(private readonly service: LearningService) {}

  @Get("learning/progress")
  @Requires("learning-progress:get-all")
  @ApiOperation({
    summary: "Joriy foydalanuvchining o‘rganish jarayonlarini olish",
  })
  @ApiOkResponse({ description: "O‘rganish jarayonlari ro‘yxati." })
  listProgress(@Req() request: AuthenticatedRequest) {
    return this.service.listProgress(request.user.id);
  }

  @Get("learning/progress/:wordId")
  @Requires("learning-progress:get-by-id")
  @ApiOperation({ summary: "So‘z bo‘yicha o‘rganish jarayonini olish" })
  @ApiParam({ name: "wordId", type: Number, example: 1 })
  @ApiOkResponse({ description: "O‘rganish jarayoni." })
  @ApiNotFoundResponse({ description: "Jarayon yoki so‘z topilmadi." })
  getProgress(
    @Req() request: AuthenticatedRequest,
    @Param("wordId", ParseIntPipe) wordId: number,
  ) {
    return this.service.getProgress(request.user.id, wordId);
  }

  @Post("learning/progress")
  @Requires("learning-progress:create")
  @ApiOperation({ summary: "O‘rganish jarayonini saqlash" })
  @ApiCreatedResponse({ description: "O‘rganish jarayoni saqlandi." })
  @ApiNotFoundResponse({ description: "So‘z topilmadi." })
  saveProgress(
    @Req() request: AuthenticatedRequest,
    @Body() dto: SaveProgressDto,
  ) {
    return this.service.saveProgress(request.user.id, dto.wordId, dto.status);
  }

  @Patch("learning/progress/:wordId")
  @Requires("learning-progress:update")
  @ApiOperation({ summary: "O‘rganish jarayonini yangilash" })
  @ApiParam({ name: "wordId", type: Number, example: 1 })
  @ApiOkResponse({ description: "O‘rganish jarayoni yangilandi." })
  @ApiNotFoundResponse({ description: "Jarayon topilmadi." })
  updateProgress(
    @Req() request: AuthenticatedRequest,
    @Param("wordId", ParseIntPipe) wordId: number,
    @Body() dto: UpdateProgressDto,
  ) {
    return this.service.updateProgress(request.user.id, wordId, dto.status);
  }

  @Delete("learning/progress/:wordId")
  @Requires("learning-progress:delete")
  @ApiOperation({ summary: "O‘rganish jarayonini o‘chirish" })
  @ApiParam({ name: "wordId", type: Number, example: 1 })
  @ApiOkResponse({ description: "O‘rganish jarayoni o‘chirildi." })
  @ApiNotFoundResponse({ description: "Jarayon topilmadi." })
  removeProgress(
    @Req() request: AuthenticatedRequest,
    @Param("wordId", ParseIntPipe) wordId: number,
  ) {
    return this.service.removeProgress(request.user.id, wordId);
  }

  @Post("word-list-categories")
  @Requires("word-list-category:create")
  @ApiOperation({ summary: "Shaxsiy so‘z ro‘yxati toifasini yaratish" })
  @ApiCreatedResponse({ description: "Toifa yaratildi." })
  createCategory(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateWordListCategoryDto,
  ) {
    return this.service.createCategory(request.user.id, dto);
  }

  @Get("word-list-categories")
  @Requires("word-list-category:get-all")
  @ApiOperation({ summary: "Shaxsiy so‘z ro‘yxati toifalarini olish" })
  @ApiOkResponse({ description: "Toifalar ro‘yxati." })
  listCategories(@Req() request: AuthenticatedRequest) {
    return this.service.listCategories(request.user.id);
  }

  @Get("word-list-categories/:id")
  @Requires("word-list-category:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha shaxsiy toifani olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Toifa ma’lumotlari." })
  @ApiNotFoundResponse({ description: "Toifa topilmadi." })
  getCategory(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.service.getCategory(request.user.id, id);
  }

  @Patch("word-list-categories/:id")
  @Requires("word-list-category:update")
  @ApiOperation({ summary: "Shaxsiy toifani yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Toifa yangilandi." })
  @ApiNotFoundResponse({ description: "Toifa topilmadi." })
  updateCategory(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateWordListCategoryDto,
  ) {
    return this.service.updateCategory(request.user.id, id, dto);
  }

  @Delete("word-list-categories/:id")
  @Requires("word-list-category:delete")
  @ApiOperation({ summary: "Shaxsiy toifani o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Toifa o‘chirildi." })
  @ApiNotFoundResponse({ description: "Toifa topilmadi." })
  deleteCategory(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.service.deleteCategory(request.user.id, id);
  }

  @Post("word-lists")
  @Requires("word-list:create")
  @ApiOperation({ summary: "Shaxsiy so‘z ro‘yxatini yaratish" })
  @ApiCreatedResponse({ description: "So‘z ro‘yxati yaratildi." })
  createWordList(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateWordListDto,
  ) {
    return this.service.createWordList(request.user.id, dto);
  }

  @Get("word-lists")
  @Requires("word-list:get-all")
  @ApiOperation({ summary: "Shaxsiy so‘z ro‘yxatlarini olish" })
  @ApiQuery({ name: "categoryId", required: false, type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z ro‘yxatlari." })
  listWordLists(
    @Req() request: AuthenticatedRequest,
    @Query("categoryId") categoryId?: string,
  ) {
    const parsedCategoryId =
      categoryId === undefined ? undefined : Number(categoryId);
    if (
      parsedCategoryId !== undefined &&
      (!Number.isInteger(parsedCategoryId) || parsedCategoryId < 1)
    ) {
      throw new BadRequestException("categoryId must be a positive integer.");
    }
    return this.service.listWordLists(request.user.id, parsedCategoryId);
  }

  @Get("word-lists/:id")
  @Requires("word-list:get-by-id")
  @ApiOperation({ summary: "ID bo‘yicha shaxsiy so‘z ro‘yxatini olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z ro‘yxati ma’lumotlari." })
  @ApiNotFoundResponse({ description: "So‘z ro‘yxati topilmadi." })
  getWordList(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.service.getWordList(request.user.id, id);
  }

  @Patch("word-lists/:id")
  @Requires("word-list:update")
  @ApiOperation({ summary: "Shaxsiy so‘z ro‘yxatini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z ro‘yxati yangilandi." })
  @ApiNotFoundResponse({ description: "So‘z ro‘yxati topilmadi." })
  updateWordList(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateWordListDto,
  ) {
    return this.service.updateWordList(request.user.id, id, dto);
  }

  @Delete("word-lists/:id")
  @Requires("word-list:delete")
  @ApiOperation({ summary: "Shaxsiy so‘z ro‘yxatini o‘chirish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "So‘z ro‘yxati o‘chirildi." })
  @ApiNotFoundResponse({ description: "So‘z ro‘yxati topilmadi." })
  deleteWordList(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.service.deleteWordList(request.user.id, id);
  }

  @Post("word-lists/:id/items")
  @Requires("word-list-item:create")
  @ApiOperation({ summary: "So‘z ro‘yxatiga so‘z qo‘shish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiCreatedResponse({ description: "So‘z ro‘yxatga qo‘shildi." })
  @ApiNotFoundResponse({ description: "So‘z yoki ro‘yxat topilmadi." })
  addWordListItem(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: AddWordListItemDto,
  ) {
    return this.service.addWordListItem(request.user.id, id, dto);
  }

  @Get("word-lists/:id/items")
  @Requires("word-list-item:get-all")
  @ApiOperation({ summary: "So‘z ro‘yxatidagi so‘zlarni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiOkResponse({ description: "Ro‘yxatdagi so‘zlar." })
  @ApiNotFoundResponse({ description: "So‘z ro‘yxati topilmadi." })
  listWordListItems(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.service.listWordListItems(request.user.id, id);
  }

  @Get("word-lists/:id/items/:wordId")
  @Requires("word-list-item:get-by-id")
  @ApiOperation({ summary: "Ro‘yxatdagi so‘zni olish" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiParam({ name: "wordId", type: Number, example: 42 })
  @ApiOkResponse({ description: "Ro‘yxat elementi." })
  @ApiNotFoundResponse({ description: "Ro‘yxat elementi topilmadi." })
  getWordListItem(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
    @Param("wordId", ParseIntPipe) wordId: number,
  ) {
    return this.service.getWordListItem(request.user.id, id, wordId);
  }

  @Patch("word-lists/:id/items/:wordId")
  @Requires("word-list-item:update")
  @ApiOperation({ summary: "Ro‘yxatdagi so‘z ma’lumotini yangilash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiParam({ name: "wordId", type: Number, example: 42 })
  @ApiOkResponse({ description: "Ro‘yxat elementi yangilandi." })
  @ApiNotFoundResponse({ description: "Ro‘yxat elementi topilmadi." })
  updateWordListItem(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
    @Param("wordId", ParseIntPipe) wordId: number,
    @Body() dto: UpdateWordListItemDto,
  ) {
    return this.service.updateWordListItem(request.user.id, id, wordId, dto);
  }

  @Delete("word-lists/:id/items/:wordId")
  @Requires("word-list-item:delete")
  @ApiOperation({ summary: "So‘zni ro‘yxatdan olib tashlash" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiParam({ name: "wordId", type: Number, example: 42 })
  @ApiOkResponse({ description: "So‘z ro‘yxatdan olib tashlandi." })
  @ApiNotFoundResponse({ description: "Ro‘yxat elementi topilmadi." })
  removeWordListItem(
    @Req() request: AuthenticatedRequest,
    @Param("id", ParseIntPipe) id: number,
    @Param("wordId", ParseIntPipe) wordId: number,
  ) {
    return this.service.removeWordListItem(request.user.id, id, wordId);
  }
}
