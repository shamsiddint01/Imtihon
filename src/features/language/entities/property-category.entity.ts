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
import { PosPropertyCategory } from './pos-property-category.entity';
import { Property } from './property.entity';

@Entity('property_categories')
@Unique(['languageId', 'title'])
export class PropertyCategory extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'language_id', type: 'int' })
  languageId: number;

  @ManyToOne(() => Language, (language) => language.propertyCategories)
  @JoinColumn({ name: 'language_id' })
  language: Language;

  @Column({ type: 'varchar', length: 64 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'is_mutually_exclusive', type: 'boolean', default: false })
  isMutuallyExclusive: boolean;

  @Column({ type: 'int', default: 1 })
  position: number;

  @OneToMany(() => Property, (property) => property.category)
  properties: Property[];

  @OneToMany(() => PosPropertyCategory, (item) => item.propertyCategory)
  partOfSpeechLinks: PosPropertyCategory[];
}
