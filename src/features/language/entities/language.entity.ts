import {
  BaseEntity,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Dictionary } from '../../dictionary/entities/dictionary.entity';
import { Domain } from './domain.entity';
import { PartOfSpeech } from './part-of-speech.entity';
import { PropertyCategory } from './property-category.entity';
import { PronunciationCategory } from './pronunciation-category.entity';
import { RelationRule } from './relation-rule.entity';

@Entity('languages')
export class Language extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 64, unique: true })
  title: string;

  @Column({ name: 'native_title', type: 'varchar', length: 64, unique: true })
  nativeTitle: string;

  @Column({ name: 'short_code', type: 'varchar', length: 8, unique: true })
  shortCode: string;

  @Column({ name: 'is_rtl', type: 'boolean', default: false })
  isRtl: boolean;

  @OneToMany(() => PartOfSpeech, (partOfSpeech) => partOfSpeech.language)
  partsOfSpeech: PartOfSpeech[];

  @OneToMany(() => RelationRule, (rule) => rule.language)
  relationRules: RelationRule[];

  @OneToMany(() => PronunciationCategory, (category) => category.language)
  pronunciationCategories: PronunciationCategory[];

  @OneToMany(() => PropertyCategory, (category) => category.language)
  propertyCategories: PropertyCategory[];

  @OneToMany(() => Domain, (domain) => domain.language)
  domains: Domain[];

  @OneToMany(() => Dictionary, (dictionary) => dictionary.sourceLanguage)
  sourceDictionaries: Dictionary[];

  @OneToMany(() => Dictionary, (dictionary) => dictionary.targetLanguage)
  targetDictionaries: Dictionary[];
}
