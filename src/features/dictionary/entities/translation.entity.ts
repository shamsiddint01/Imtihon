import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Dictionary } from './dictionary.entity';
import { Meaning } from './meaning.entity';
import { Word } from './word.entity';

@Entity('translations')
export class Translation extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'dictionary_id', type: 'int' })
  dictionaryId: number;

  @ManyToOne(() => Dictionary, (dictionary) => dictionary.translations)
  @JoinColumn({ name: 'dictionary_id' })
  dictionary: Dictionary;

  @Column({ name: 'word_id', type: 'int' })
  wordId: number;

  @ManyToOne(() => Word, (word) => word.translations)
  @JoinColumn({ name: 'word_id' })
  word: Word;

  @Column({ name: 'meaning_id', type: 'int' })
  meaningId: number;

  @ManyToOne(() => Meaning, (meaning) => meaning.translations)
  @JoinColumn({ name: 'meaning_id' })
  meaning: Meaning;

  @Column({ type: 'varchar', length: 512 })
  value: string;

  @Column({ name: 'normalized_value', type: 'varchar', length: 512 })
  normalizedValue: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'int', default: 1 })
  position: number;
}
