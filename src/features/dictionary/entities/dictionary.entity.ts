import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Language } from '../../language/entities/language.entity';
import { Word } from './word.entity';
import { Translation } from './translation.entity';
import { WordListCategory } from '../../learning/entities/word-list-category.entity';

@Entity('dictionaries')
export class Dictionary extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 128 })
  title: string;

  @Column({ type: 'varchar', nullable: true })
  description: string | null;

  @Column({ name: 'source_language_id', type: 'int' })
  sourceLanguageId: number;

  @ManyToOne(() => Language, (language) => language.sourceDictionaries)
  @JoinColumn({ name: 'source_language_id' })
  sourceLanguage: Language;

  @Column({ name: 'target_language_id', type: 'int' })
  targetLanguageId: number;

  @ManyToOne(() => Language, (language) => language.targetDictionaries)
  @JoinColumn({ name: 'target_language_id' })
  targetLanguage: Language;

  @Column({ name: 'word_count', type: 'int', default: 0 })
  wordCount: number;

  @Column({ name: 'is_active', type: 'boolean', default: false })
  isActive: boolean;

  @OneToMany(() => Word, (word) => word.dictionary)
  words: Word[];

  @OneToMany(() => Translation, (translation) => translation.dictionary)
  translations: Translation[];

  @OneToMany(() => WordListCategory, (category) => category.dictionary)
  wordListCategories: WordListCategory[];
}
