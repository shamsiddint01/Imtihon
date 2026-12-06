import {
  BaseEntity,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Domain } from '../../language/entities/domain.entity';
import { Meaning } from './meaning.entity';

@Entity('meaning_domains')
export class MeaningDomain extends BaseEntity {
  @PrimaryColumn({ name: 'meaning_id', type: 'int' })
  meaningId: number;

  @ManyToOne(() => Meaning, (meaning) => meaning.domains)
  @JoinColumn({ name: 'meaning_id' })
  meaning: Meaning;

  @PrimaryColumn({ name: 'domain_id', type: 'int' })
  domainId: number;

  @ManyToOne(() => Domain, (domain) => domain.meanings)
  @JoinColumn({ name: 'domain_id' })
  domain: Domain;
}
