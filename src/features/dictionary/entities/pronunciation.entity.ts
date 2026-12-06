import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PronunciationCategory } from '../../language/entities/pronunciation-category.entity';
import { Word } from './word.entity';

@Entity('pronunciations')
export class Pronunciation extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'word_id', type: 'int' })
  wordId: number;

  @ManyToOne(() => Word, (word) => word.pronunciations)
  @JoinColumn({ name: 'word_id' })
  word: Word;

  @Column({ name: 'category_id', type: 'int' })
  categoryId: number;

  @ManyToOne(() => PronunciationCategory, (category) => category.pronunciations)
  @JoinColumn({ name: 'category_id' })
  category: PronunciationCategory;

  @Column({ type: 'varchar', length: 128 })
  value: string;

  @Column({ type: 'varchar', length: 256, nullable: true })
  audio: string | null;
}
