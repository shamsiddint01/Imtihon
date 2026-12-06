import {
  BaseEntity,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { PartOfSpeech } from './part-of-speech.entity';
import { PropertyCategory } from './property-category.entity';

@Entity('pos_property_categories')
export class PosPropertyCategory extends BaseEntity {
  @PrimaryColumn({ name: 'part_of_speech_id', type: 'int' })
  partOfSpeechId: number;

  @ManyToOne(
    () => PartOfSpeech,
    (partOfSpeech) => partOfSpeech.propertyCategories,
  )
  @JoinColumn({ name: 'part_of_speech_id' })
  partOfSpeech: PartOfSpeech;

  @PrimaryColumn({ name: 'property_category_id', type: 'int' })
  propertyCategoryId: number;

  @ManyToOne(() => PropertyCategory, (category) => category.partOfSpeechLinks)
  @JoinColumn({ name: 'property_category_id' })
  propertyCategory: PropertyCategory;
}
