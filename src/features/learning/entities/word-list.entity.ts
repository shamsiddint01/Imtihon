import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { WordListCategory } from './word-list-category.entity';
import { WordListItem } from './word-list-item.entity';

@Entity('word_lists')
export class WordList extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'category_id', type: 'int' })
  categoryId: number;

  @ManyToOne(() => WordListCategory, (category) => category.lists)
  @JoinColumn({ name: 'category_id' })
  category: WordListCategory;

  @Column({ type: 'varchar', length: 128 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'word_count', type: 'int', default: 0 })
  wordCount: number;

  @Column({ type: 'int', default: 1 })
  position: number;

  @OneToMany(() => WordListItem, (item) => item.wordList)
  items: WordListItem[];
}
