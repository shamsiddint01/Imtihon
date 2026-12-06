import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { LearningStatus } from '../../../core/database/enums';
import { User } from '../../auth/entities/user.entity';
import { Word } from '../../dictionary/entities/word.entity';

@Entity('user_word_progress')
export class UserWordProgress extends BaseEntity {
  @PrimaryColumn({ name: 'user_id', type: 'int' })
  userId: number;

  @ManyToOne(() => User, (user) => user.progress, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @PrimaryColumn({ name: 'word_id', type: 'int' })
  wordId: number;

  @ManyToOne(() => Word, (word) => word.progress)
  @JoinColumn({ name: 'word_id' })
  word: Word;

  @Column({
    type: 'enum',
    enum: LearningStatus,
    enumName: 'learningStatus',
    default: LearningStatus.new,
  })
  status: LearningStatus;
}
