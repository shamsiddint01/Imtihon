import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ThesaurusRelationType } from '../../../core/database/enums';
import { Language } from './language.entity';
import { PartOfSpeech } from './part-of-speech.entity';

@Entity('relation_rules')
export class RelationRule extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'language_id', type: 'int' })
  languageId: number;

  @ManyToOne(() => Language, (language) => language.relationRules)
  @JoinColumn({ name: 'language_id' })
  language: Language;

  @Column({ name: 'source_part_of_speech_id', type: 'int' })
  sourcePartOfSpeechId: number;

  @ManyToOne(
    () => PartOfSpeech,
    (partOfSpeech) => partOfSpeech.sourceRelationRules,
  )
  @JoinColumn({ name: 'source_part_of_speech_id' })
  sourcePartOfSpeech: PartOfSpeech;

  @Column({ name: 'target_part_of_speech_id', type: 'int' })
  targetPartOfSpeechId: number;

  @ManyToOne(
    () => PartOfSpeech,
    (partOfSpeech) => partOfSpeech.targetRelationRules,
  )
  @JoinColumn({ name: 'target_part_of_speech_id' })
  targetPartOfSpeech: PartOfSpeech;

  @Column({
    name: 'relation_type',
    type: 'enum',
    enum: ThesaurusRelationType,
    enumName: 'thesaurusRelationType',
  })
  relationType: ThesaurusRelationType;
}
