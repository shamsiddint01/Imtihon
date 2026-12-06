import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Word } from '../../dictionary/entities/word.entity';
import { WordList } from './word-list.entity';

@Entity('word_list_items')
export class WordListItem extends BaseEntity {
  @PrimaryColumn({ name: 'word_list_id', type: 'int' })
  wordListId: number;

  @ManyToOne(() => WordList, (wordList) => wordList.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'word_list_id' })
  wordList: WordList;

  @PrimaryColumn({ name: 'word_id', type: 'int' })
  wordId: number;

  @ManyToOne(() => Word, (word) => word.wordLists)
  @JoinColumn({ name: 'word_id' })
  word: Word;

  @Column({ type: 'int', default: 1 })
  position: number;
}
