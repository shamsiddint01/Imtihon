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
import { Pronunciation } from '../../dictionary/entities/pronunciation.entity';

@Entity('pronunciation_categories')
@Unique(['languageId', 'title'])
export class PronunciationCategory extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'language_id', type: 'int' })
  languageId: number;

  @ManyToOne(() => Language, (language) => language.pronunciationCategories)
  @JoinColumn({ name: 'language_id' })
  language: Language;

  @Column({ type: 'varchar', length: 128 })
  title: string;

  @Column({ type: 'varchar', nullable: true })
  description: string | null;

  @Column({ type: 'int', default: 1 })
  position: number;

  @OneToMany(() => Pronunciation, (pronunciation) => pronunciation.category)
  pronunciations: Pronunciation[];
}
