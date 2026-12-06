import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DataSource,
  DeepPartial,
  EntityTarget,
  FindOptionsWhere,
  ObjectLiteral,
} from 'typeorm';
import { handleDatabaseError } from '../../core/database/database-error';
import { normalizeValue } from '../../core/database/normalize-value';
import { Domain } from '../language/entities/domain.entity';
import { Property } from '../language/entities/property.entity';
import { UserWordProgress } from '../learning/entities/user-word-progress.entity';
import { WordListItem } from '../learning/entities/word-list-item.entity';
import { Collocation } from './entities/collocation.entity';
import { Meaning } from './entities/meaning.entity';
import { MeaningDomain } from './entities/meaning-domain.entity';
import { MeaningProperty } from './entities/meaning-property.entity';
import { MeaningRelation } from './entities/meaning-relation.entity';
import { Pronunciation } from './entities/pronunciation.entity';
import { Translation } from './entities/translation.entity';
import { Word } from './entities/word.entity';

@Injectable()
export class DictionaryService {
  constructor(private readonly dataSource: DataSource) {}

  async list<T extends ObjectLiteral>(entity: EntityTarget<T>) {
    return this.dataSource.getRepository(entity).find();
  }

  async get<T extends ObjectLiteral>(
    entity: EntityTarget<T>,
    id: number,
    name: string,
  ) {
    const item = await this.dataSource
      .getRepository(entity)
      .createQueryBuilder('item')
      .where('item.id = :id', { id })
      .getOne();
    if (!item) {
      throw new NotFoundException(`${name} with given id does not exist.`);
    }
    return item;
  }

  async create<T extends ObjectLiteral>(
    entity: EntityTarget<T>,
    payload: DeepPartial<T>,
  ) {
    const repository = this.dataSource.getRepository(entity);
    try {
      return await repository.save(repository.create(payload));
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async update<T extends ObjectLiteral>(
    entity: EntityTarget<T>,
    id: number,
    payload: DeepPartial<T>,
    name: string,
  ) {
    const repository = this.dataSource.getRepository(entity);
    const item = await this.get(entity, id, name);
    Object.assign(item, payload);
    try {
      return await repository.save(item);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async delete<T extends ObjectLiteral>(
    entity: EntityTarget<T>,
    id: number,
    name: string,
  ) {
    const repository = this.dataSource.getRepository(entity);
    const item = await this.get(entity, id, name);
    try {
      await repository.remove(item);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async createWord(payload: DeepPartial<Word>) {
    const normalizedValue = this.normalizeRequired(payload.value, 128);
    const repository = this.dataSource.getRepository(Word);
    const word = repository.create(payload);
    word.normalizedValue = normalizedValue;
    try {
      return await repository.save(word);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updateWord(id: number, payload: DeepPartial<Word>) {
    const word = await this.get(Word, id, 'Word');
    const changesRelationship =
      (payload.dictionaryId !== undefined &&
        payload.dictionaryId !== word.dictionaryId) ||
      (payload.partOfSpeechId !== undefined &&
        payload.partOfSpeechId !== word.partOfSpeechId);
    if (changesRelationship) {
      const [
        hasMeanings,
        hasPronunciations,
        hasTranslations,
        hasProgress,
        hasLists,
      ] = await Promise.all([
        this.dataSource.getRepository(Meaning).existsBy({ wordId: id }),
        this.dataSource.getRepository(Pronunciation).existsBy({ wordId: id }),
        this.dataSource.getRepository(Translation).existsBy({ wordId: id }),
        this.dataSource
          .getRepository(UserWordProgress)
          .existsBy({ wordId: id }),
        this.dataSource.getRepository(WordListItem).existsBy({ wordId: id }),
      ]);
      if (
        hasMeanings ||
        hasPronunciations ||
        hasTranslations ||
        hasProgress ||
        hasLists
      ) {
        throw new ConflictException(
          'A word with related records cannot change its dictionary or part of speech.',
        );
      }
    }

    Object.assign(word, payload);
    if (payload.value !== undefined) {
      word.normalizedValue = this.normalizeRequired(payload.value, 128);
    }
    try {
      return await this.dataSource.getRepository(Word).save(word);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async createMeaning(payload: DeepPartial<Meaning>) {
    const normalizedValue = this.normalizeRequired(payload.value);
    const repository = this.dataSource.getRepository(Meaning);
    const meaning = repository.create(payload);
    meaning.normalizedValue = normalizedValue;
    try {
      return await repository.save(meaning);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updateMeaning(id: number, payload: DeepPartial<Meaning>) {
    const meaning = await this.get(Meaning, id, 'Meaning');
    if (payload.wordId !== undefined && payload.wordId !== meaning.wordId) {
      const [hasDomains, hasProperties, hasRelations, hasTranslations] =
        await Promise.all([
          this.dataSource
            .getRepository(MeaningDomain)
            .existsBy({ meaningId: id }),
          this.dataSource
            .getRepository(MeaningProperty)
            .existsBy({ meaningId: id }),
          this.dataSource
            .getRepository(MeaningRelation)
            .createQueryBuilder('relation')
            .where(
              'relation.sourceMeaningId = :id OR relation.targetMeaningId = :id',
              { id },
            )
            .getExists(),
          this.dataSource
            .getRepository(Translation)
            .existsBy({ meaningId: id }),
        ]);
      if (hasDomains || hasProperties || hasRelations || hasTranslations) {
        throw new ConflictException(
          'A meaning with related records cannot be moved to another word.',
        );
      }
    }

    Object.assign(meaning, payload);
    if (payload.value !== undefined) {
      meaning.normalizedValue = this.normalizeRequired(payload.value);
    }
    try {
      return await this.dataSource.getRepository(Meaning).save(meaning);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async createTranslation(payload: DeepPartial<Translation>) {
    const normalizedValue = this.normalizeRequired(payload.value, 512);
    const repository = this.dataSource.getRepository(Translation);
    const translation = repository.create(payload);
    translation.normalizedValue = normalizedValue;
    try {
      return await repository.save(translation);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updateTranslation(id: number, payload: DeepPartial<Translation>) {
    const translation = await this.get(Translation, id, 'Translation');
    Object.assign(translation, payload);
    if (payload.value !== undefined) {
      translation.normalizedValue = this.normalizeRequired(payload.value, 512);
    }
    try {
      return await this.dataSource.getRepository(Translation).save(translation);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async createCollocation(payload: DeepPartial<Collocation>) {
    const normalizedValue = this.normalizeRequired(payload.value, 256);
    const repository = this.dataSource.getRepository(Collocation);
    const collocation = repository.create(payload);
    collocation.normalizedValue = normalizedValue;
    try {
      return await repository.save(collocation);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async updateCollocation(id: number, payload: DeepPartial<Collocation>) {
    const collocation = await this.get(Collocation, id, 'Collocation');
    Object.assign(collocation, payload);
    if (payload.value !== undefined) {
      collocation.normalizedValue = this.normalizeRequired(payload.value, 256);
    }
    try {
      return await this.dataSource.getRepository(Collocation).save(collocation);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async addMeaningDomain(meaningId: number, domainId: number) {
    const [meaning, domain] = await Promise.all([
      this.dataSource.getRepository(Meaning).findOneBy({ id: meaningId }),
      this.dataSource.getRepository(Domain).findOneBy({ id: domainId }),
    ]);
    if (!meaning) {
      throw new NotFoundException('Meaning with given id does not exist.');
    }
    if (!domain) {
      throw new NotFoundException('Domain with given id does not exist.');
    }
    return this.create(MeaningDomain, { meaningId, domainId });
  }

  async addMeaningProperty(meaningId: number, propertyId: number) {
    const [meaning, property] = await Promise.all([
      this.dataSource.getRepository(Meaning).findOneBy({ id: meaningId }),
      this.dataSource
        .getRepository(Property)
        .findOneBy({ id: propertyId }),
    ]);
    if (!meaning) {
      throw new NotFoundException('Meaning with given id does not exist.');
    }
    if (!property) {
      throw new NotFoundException('Property with given id does not exist.');
    }

    return this.create(MeaningProperty, { meaningId, propertyId });
  }

  async addMeaningRelation(
    sourceMeaningId: number,
    targetMeaningId: number,
    relationType: MeaningRelation['relationType'],
  ) {
    return this.create(MeaningRelation, {
      sourceMeaningId,
      targetMeaningId,
      relationType,
    });
  }

  async removeLink<T extends ObjectLiteral>(
    entity: EntityTarget<T>,
    where: FindOptionsWhere<T>,
    message: string,
  ) {
    const repository = this.dataSource.getRepository(entity);
    const item = await repository.findOneBy(where);
    if (!item) {
      throw new NotFoundException(message);
    }
    try {
      await repository.remove(item);
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  private normalizeRequired(value: string | undefined, maxLength?: number) {
    if (value === undefined) {
      throw new BadRequestException('A value is required.');
    }
    const normalized = normalizeValue(value);
    if (!normalized) {
      throw new BadRequestException('A value cannot be empty.');
    }
    if (maxLength && Array.from(normalized).length > maxLength) {
      throw new BadRequestException(
        `The normalized value cannot exceed ${maxLength} characters.`,
      );
    }
    return normalized;
  }
}
