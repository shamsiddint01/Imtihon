import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CefrLevel } from '../../../core/database/enums';
import { Example } from './example.entity';
import { MeaningDomain } from './meaning-domain.entity';
import { MeaningProperty } from './meaning-property.entity';
import { MeaningRelation } from './meaning-relation.entity';
import { Translation } from './translation.entity';
import { Word } from './word.entity';
import { Collocation } from './collocation.entity';

@Entity('meanings')
export class Meaning extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'word_id', type: 'int' })
  wordId: number;

  @ManyToOne(() => Word, (word) => word.meanings)
  @JoinColumn({ name: 'word_id' })
  word: Word;

  @Column({ name: 'short_value', type: 'varchar', length: 128, nullable: true })
  shortValue: string | null;

  @Column({ type: 'varchar' })
  value: string;

  @Column({ name: 'normalized_value', type: 'varchar', nullable: true })
  normalizedValue: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({
    name: 'cefr_level',
    type: 'enum',
    enum: CefrLevel,
    enumName: 'cefrLevel',
    nullable: true,
  })
  cefrLevel: CefrLevel | null;

  @Column({ type: 'int', default: 1 })
  position: number;

  @OneToMany(() => Example, (example) => example.meaning)
  examples: Example[];

  @OneToMany(() => MeaningDomain, (item) => item.meaning)
  domains: MeaningDomain[];

  @OneToMany(() => MeaningProperty, (item) => item.meaning)
  properties: MeaningProperty[];

  @OneToMany(() => MeaningRelation, (relation) => relation.sourceMeaning)
  outgoingRelations: MeaningRelation[];

  @OneToMany(() => MeaningRelation, (relation) => relation.targetMeaning)
  incomingRelations: MeaningRelation[];

  @OneToMany(() => Translation, (translation) => translation.meaning)
  translations: Translation[];

  @OneToMany(() => Collocation, (collocation) => collocation.meaning)
  collocations: Collocation[];
}
