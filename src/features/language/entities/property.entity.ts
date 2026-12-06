import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MeaningProperty } from '../../dictionary/entities/meaning-property.entity';
import { PropertyCategory } from './property-category.entity';

@Entity('properties')
export class Property extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ name: 'categoryId', type: 'int' })
  categoryId: number;

  @ManyToOne(() => PropertyCategory, (category) => category.properties)
  @JoinColumn({ name: 'categoryId' })
  category: PropertyCategory;

  @Column({ type: 'varchar', length: 64 })
  value: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'int', default: 1 })
  position: number;

  @OneToMany(() => MeaningProperty, (item) => item.property)
  meanings: MeaningProperty[];
}
