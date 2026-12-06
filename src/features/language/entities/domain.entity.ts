import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Language } from './language.entity';
import { MeaningDomain } from '../../dictionary/entities/meaning-domain.entity';

@Entity('domains')
export class Domain extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'language_id', type: 'int' })
  languageId: number;

  @ManyToOne(() => Language, (language) => language.domains)
  @JoinColumn({ name: 'language_id' })
  language: Language;

  @Column({ name: 'parent_id', type: 'int', nullable: true })
  parentId: number | null;

  @ManyToOne(() => Domain, (domain) => domain.children, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent: Domain | null;

  @OneToMany(() => Domain, (domain) => domain.parent)
  children: Domain[];

  @Column({ type: 'varchar', length: 128 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'int', default: 1 })
  position: number;

  @OneToMany(() => MeaningDomain, (item) => item.domain)
  meanings: MeaningDomain[];
}
