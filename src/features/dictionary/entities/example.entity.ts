import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Meaning } from './meaning.entity';

@Entity('examples')
export class Example extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'meaning_id', type: 'int' })
  meaningId: number;

  @ManyToOne(() => Meaning, (meaning) => meaning.examples)
  @JoinColumn({ name: 'meaning_id' })
  meaning: Meaning;

  @Column({ type: 'text' })
  value: string;

  @Column({ type: 'varchar' })
  usage: string;
}
