import {
  BaseEntity,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { ThesaurusRelationType } from '../../../core/database/enums';
import { Meaning } from './meaning.entity';

@Entity('meaning_relations')
export class MeaningRelation extends BaseEntity {
  @PrimaryColumn({ name: 'source_meaning_id', type: 'int' })
  sourceMeaningId: number;

  @ManyToOne(() => Meaning, (meaning) => meaning.outgoingRelations)
  @JoinColumn({ name: 'source_meaning_id' })
  sourceMeaning: Meaning;

  @PrimaryColumn({ name: 'target_meaning_id', type: 'int' })
  targetMeaningId: number;

  @ManyToOne(() => Meaning, (meaning) => meaning.incomingRelations)
  @JoinColumn({ name: 'target_meaning_id' })
  targetMeaning: Meaning;

  @PrimaryColumn({
    name: 'relation_type',
    type: 'enum',
    enum: ThesaurusRelationType,
    enumName: 'thesaurusRelationType',
  })
  relationType: ThesaurusRelationType;
}
