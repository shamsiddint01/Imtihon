import {
  BaseEntity,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Property } from '../../language/entities/property.entity';
import { Meaning } from './meaning.entity';

@Entity('meaning_properties')
export class MeaningProperty extends BaseEntity {
  @PrimaryColumn({ name: 'meaning_id', type: 'int' })
  meaningId: number;

  @ManyToOne(() => Meaning, (meaning) => meaning.properties)
  @JoinColumn({ name: 'meaning_id' })
  meaning: Meaning;

  @PrimaryColumn({ name: 'property_id', type: 'int' })
  propertyId: number;

  @ManyToOne(() => Property, (property) => property.meanings)
  @JoinColumn({ name: 'property_id' })
  property: Property;
}
