import { Injectable, NotFoundException } from '@nestjs/common';
import {
  DataSource,
  DeepPartial,
  EntityTarget,
  ObjectLiteral,
} from 'typeorm';
import { handleDatabaseError } from '../../core/database/database-error';
import { PosPropertyCategory } from './entities/pos-property-category.entity';

@Injectable()
export class LanguageService {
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

  async addPosPropertyCategory(
    partOfSpeechId: number,
    propertyCategoryId: number,
  ) {
    return this.create(PosPropertyCategory, {
      partOfSpeechId,
      propertyCategoryId,
    });
  }

  async removePosPropertyCategory(
    partOfSpeechId: number,
    propertyCategoryId: number,
  ) {
    const repository = this.dataSource.getRepository(PosPropertyCategory);
    const item = await repository.findOneBy({
      partOfSpeechId,
      propertyCategoryId,
    });
    if (!item) {
      throw new NotFoundException('Part of speech property category link does not exist.');
    }
    try {
      await repository.remove(item);
    } catch (error) {
      handleDatabaseError(error);
    }
  }
}
