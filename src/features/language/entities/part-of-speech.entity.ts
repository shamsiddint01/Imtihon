import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Language } from './language.entity';
import { PosPropertyCategory } from './pos-property-category.entity';
import { RelationRule } from './relation-rule.entity';
import { Word } from '../../dictionary/entities/word.entity';

@Entity('parts_of_speech')
@Unique(['languageId', 'title'])
export class PartOfSpeech extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'language_id', type: 'int' })
  languageId: number;

  @ManyToOne(() => Language, (language) => language.partsOfSpeech)
  @JoinColumn({ name: 'language_id' })
  language: Language;

  @Column({ type: 'varchar', length: 64 })
  title: string;

  @Column({ name: 'short_title', type: 'varchar', length: 16, nullable: true })
  shortTitle: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'int', default: 1 })
  position: number;

  @OneToMany(() => Word, (word) => word.partOfSpeech)
  words: Word[];

  @OneToMany(() => RelationRule, (rule) => rule.sourcePartOfSpeech)
  sourceRelationRules: RelationRule[];

  @OneToMany(() => RelationRule, (rule) => rule.targetPartOfSpeech)
  targetRelationRules: RelationRule[];

  @OneToMany(() => PosPropertyCategory, (item) => item.partOfSpeech)
  propertyCategories: PosPropertyCategory[];
}
