import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PartOfSpeech } from '../../language/entities/part-of-speech.entity';
import { Dictionary } from './dictionary.entity';
import { Meaning } from './meaning.entity';
import { Pronunciation } from './pronunciation.entity';
import { Translation } from './translation.entity';
import { UserWordProgress } from '../../learning/entities/user-word-progress.entity';
import { WordListItem } from '../../learning/entities/word-list-item.entity';

@Entity('words')
export class Word extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'dictionary_id', type: 'int' })
  dictionaryId: number;

  @ManyToOne(() => Dictionary, (dictionary) => dictionary.words)
  @JoinColumn({ name: 'dictionary_id' })
  dictionary: Dictionary;

  @Column({ name: 'part_of_speech_id', type: 'int' })
  partOfSpeechId: number;

  @ManyToOne(() => PartOfSpeech, (partOfSpeech) => partOfSpeech.words)
  @JoinColumn({ name: 'part_of_speech_id' })
  partOfSpeech: PartOfSpeech;

  @Column({ type: 'varchar', length: 128 })
  value: string;

  @Column({ name: 'normalized_value', type: 'varchar', length: 128 })
  normalizedValue: string;

  @OneToMany(() => Meaning, (meaning) => meaning.word)
  meanings: Meaning[];

  @OneToMany(() => Pronunciation, (pronunciation) => pronunciation.word)
  pronunciations: Pronunciation[];

  @OneToMany(() => Translation, (translation) => translation.word)
  translations: Translation[];

  @OneToMany(() => UserWordProgress, (progress) => progress.word)
  progress: UserWordProgress[];

  @OneToMany(() => WordListItem, (item) => item.word)
  wordLists: WordListItem[];
}
