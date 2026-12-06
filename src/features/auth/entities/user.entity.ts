import { BaseEntity, Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UserRole } from './user-role.entity';

@Entity('users')
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 32 })
  firstName: string;

  @Column({ length: 32 })
  lastName: string;

  @Column({ length: 32, unique: true })
  username: string;

  @Column({ length: 128 })
  password: string;

  @OneToMany(() => UserRole, (ur) => ur.user)
  roles: UserRole[];
}
