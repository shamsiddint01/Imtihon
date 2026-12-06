import {
  BaseEntity,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserRole } from './user-role.entity';
import { UserPermission } from './user-permission.entity';
import { Gender } from '../../../core/database/enums';
import { UserWordProgress } from '../../learning/entities/user-word-progress.entity';
import { WordListCategory } from '../../learning/entities/word-list-category.entity';

@Entity('users')
export class User extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ length: 64, unique: true })
  username: string;

  @Column({ name: 'first_name', type: 'varchar', length: 32 })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 32 })
  lastName: string;

  @Column({
    name: 'profile_image',
    type: 'varchar',
    length: 256,
    nullable: true,
  })
  profileImage: string | null;

  @Column({ type: 'enum', enum: Gender, enumName: 'gender' })
  gender: Gender;

  @Column({ name: 'birth_date', type: 'date' })
  birthDate: string;

  @Column({ type: 'varchar', length: 128 })
  password: string;

  @Column({ name: 'phone_number', type: 'varchar', length: 32 })
  phoneNumber: string;

  @OneToMany(() => UserRole, (userRole) => userRole.user)
  roles: UserRole[];

  @OneToMany(() => UserPermission, (userPermission) => userPermission.user)
  permissions: UserPermission[];

  @OneToMany(() => UserWordProgress, (progress) => progress.user)
  progress: UserWordProgress[];

  @OneToMany(() => WordListCategory, (category) => category.user)
  wordListCategories: WordListCategory[];
}
