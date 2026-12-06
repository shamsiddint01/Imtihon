import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Meaning } from './meaning.entity';

@Entity('collocations')
export class Collocation extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'meaning_id', type: 'int' })
  meaningId: number;

  @ManyToOne(() => Meaning, (meaning) => meaning.collocations)
  @JoinColumn({ name: 'meaning_id' })
  meaning: Meaning;

  @Column({ type: 'varchar', length: 256 })
  value: string;

  @Column({ name: 'normalized_value', type: 'varchar', length: 256 })
  normalizedValue: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'int', default: 1 })
  position: number;
}
