import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { Dictionary } from '../../dictionary/entities/dictionary.entity';
import { WordList } from './word-list.entity';

@Entity('word_list_categories')
export class WordListCategory extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @ManyToOne(() => User, (user) => user.wordListCategories, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'dictionary_id', type: 'int' })
  dictionaryId: number;

  @ManyToOne(() => Dictionary, (dictionary) => dictionary.wordListCategories)
  @JoinColumn({ name: 'dictionary_id' })
  dictionary: Dictionary;

  @Column({ name: 'parent_id', type: 'int', nullable: true })
  parentId: number | null;

  @ManyToOne(() => WordListCategory, (category) => category.children, {
    nullable: true,
  })
  @JoinColumn({ name: 'parent_id' })
  parent: WordListCategory | null;

  @OneToMany(() => WordListCategory, (category) => category.parent)
  children: WordListCategory[];

  @Column({ type: 'varchar', length: 128 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'list_count', type: 'int', default: 0 })
  listCount: number;

  @Column({ name: 'word_count', type: 'int', default: 0 })
  wordCount: number;

  @Column({ type: 'int', default: 1 })
  position: number;

  @OneToMany(() => WordList, (wordList) => wordList.category)
  lists: WordList[];
}
