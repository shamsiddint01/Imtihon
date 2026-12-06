import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LearningStatus } from '../../core/database/enums';
import { handleDatabaseError } from '../../core/database/database-error';
import { Word } from '../dictionary/entities/word.entity';
import { UserWordProgress } from './entities/user-word-progress.entity';
import { WordList } from './entities/word-list.entity';
import { WordListCategory } from './entities/word-list-category.entity';
import { WordListItem } from './entities/word-list-item.entity';
import {
  AddWordListItemDto,
  CreateWordListCategoryDto,
  CreateWordListDto,
  UpdateWordListCategoryDto,
  UpdateWordListDto,
  UpdateWordListItemDto,
} from './dtos/learning.dto';

@Injectable()
export class LearningService {
  constructor(private readonly dataSource: DataSource) {}

  async listProgress(userId: number) {
    return this.dataSource
      .getRepository(UserWordProgress)
      .find({ where: { userId } });
  }

  async getProgress(userId: number, wordId: number) {
    const progress = await this.dataSource
      .getRepository(UserWordProgress)
      .findOneBy({ userId, wordId });
    if (!progress) {
      throw new NotFoundException('Progress record does not exist.');
    }
    return progress;
  }

  async saveProgress(userId: number, wordId: number, status?: LearningStatus) {
    const repository = this.dataSource.getRepository(UserWordProgress);
    let progress = await repository.findOneBy({ userId, wordId });
    if (progress) {
      if (status !== undefined) {
        progress.status = status;
      }
    } else {
      progress = repository.create({
        userId,
        wordId,
        status: status ?? LearningStatus.new,
      });
    }

    try {
      return await repository.save(progress);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updateProgress(userId: number, wordId: number, status: LearningStatus) {
    const progress = await this.getProgress(userId, wordId);
    progress.status = status;
    return this.dataSource.getRepository(UserWordProgress).save(progress);
  }

  async removeProgress(userId: number, wordId: number) {
    const repository = this.dataSource.getRepository(UserWordProgress);
    const progress = await repository.findOneBy({ userId, wordId });
    if (!progress) {
      throw new NotFoundException('Progress record does not exist.');
    }
    await repository.remove(progress);
  }

  async listCategories(userId: number) {
    return this.dataSource.getRepository(WordListCategory).find({
      where: { userId },
    });
  }

  async getCategory(userId: number, id: number) {
    const category = await this.dataSource
      .getRepository(WordListCategory)
      .findOneBy({ id, userId });
    if (!category) {
      throw new NotFoundException('Word list category does not exist.');
    }
    return category;
  }

  async createCategory(userId: number, dto: CreateWordListCategoryDto) {
    if (dto.parentId != null) {
      const parent = await this.dataSource
        .getRepository(WordListCategory)
        .findOneBy({ id: dto.parentId, userId });
      if (!parent) {
        throw new NotFoundException('Parent category does not exist.');
      }
    }
    const repository = this.dataSource.getRepository(WordListCategory);
    try {
      const category = repository.create();
      Object.assign(category, dto);
      category.userId = userId;
      return await repository.save(category);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updateCategory(
    userId: number,
    id: number,
    dto: UpdateWordListCategoryDto,
  ) {
    const category = await this.getCategory(userId, id);
    if (dto.parentId != null) {
      const parent = await this.dataSource
        .getRepository(WordListCategory)
        .findOneBy({ id: dto.parentId, userId });
      if (!parent) {
        throw new NotFoundException('Parent category does not exist.');
      }
    }
    Object.assign(category, dto);
    try {
      return await this.dataSource
        .getRepository(WordListCategory)
        .save(category);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async deleteCategory(userId: number, id: number) {
    const category = await this.getCategory(userId, id);
    try {
      await this.dataSource.getRepository(WordListCategory).remove(category);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async listWordLists(userId: number, categoryId?: number) {
    if (categoryId !== undefined) {
      await this.getCategory(userId, categoryId);
      return this.dataSource.getRepository(WordList).find({
        where: { categoryId, category: { userId } },
      });
    }

    return this.dataSource.getRepository(WordList).find({
      where: { category: { userId } },
    });
  }

  async getWordList(userId: number, id: number) {
    const wordList = await this.dataSource.getRepository(WordList).findOne({
      where: { id, category: { userId } },
      relations: { category: true },
    });
    if (!wordList) {
      throw new NotFoundException('Word list does not exist.');
    }
    return wordList;
  }

  async createWordList(userId: number, dto: CreateWordListDto) {
    await this.getCategory(userId, dto.categoryId);
    const repository = this.dataSource.getRepository(WordList);
    try {
      return await repository.save(repository.create(dto));
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updateWordList(userId: number, id: number, dto: UpdateWordListDto) {
    const wordList = await this.getWordList(userId, id);
    if (dto.categoryId !== undefined) {
      wordList.category = await this.getCategory(userId, dto.categoryId);
    }
    Object.assign(wordList, dto);
    try {
      return await this.dataSource.getRepository(WordList).save(wordList);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async deleteWordList(userId: number, id: number) {
    const wordList = await this.getWordList(userId, id);
    try {
      await this.dataSource.getRepository(WordList).remove(wordList);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async listWordListItems(userId: number, wordListId: number) {
    await this.getWordList(userId, wordListId);
    return this.dataSource
      .getRepository(WordListItem)
      .find({ where: { wordListId } });
  }

  async getWordListItem(userId: number, wordListId: number, wordId: number) {
    await this.getWordList(userId, wordListId);
    const item = await this.dataSource
      .getRepository(WordListItem)
      .findOneBy({ wordListId, wordId });
    if (!item) {
      throw new NotFoundException('Word list item does not exist.');
    }
    return item;
  }

  async addWordListItem(
    userId: number,
    wordListId: number,
    dto: AddWordListItemDto,
  ) {
    const wordList = await this.getWordList(userId, wordListId);
    const word = await this.dataSource.getRepository(Word).findOneBy({
      id: dto.wordId,
      dictionaryId: wordList.category.dictionaryId,
    });
    if (!word) {
      throw new BadRequestException(
        'The word must belong to this list category dictionary.',
      );
    }
    const repository = this.dataSource.getRepository(WordListItem);
    try {
      return await repository.save(
        repository.create({
          wordListId,
          wordId: dto.wordId,
          position: dto.position ?? 1,
        }),
      );
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async removeWordListItem(userId: number, wordListId: number, wordId: number) {
    await this.getWordList(userId, wordListId);
    const repository = this.dataSource.getRepository(WordListItem);
    const item = await repository.findOneBy({ wordListId, wordId });
    if (!item) {
      throw new NotFoundException('Word list item does not exist.');
    }
    await repository.remove(item);
  }

  async updateWordListItem(
    userId: number,
    wordListId: number,
    wordId: number,
    dto: UpdateWordListItemDto,
  ) {
    const item = await this.getWordListItem(userId, wordListId, wordId);
    item.position = dto.position;
    return this.dataSource.getRepository(WordListItem).save(item);
  }
}
