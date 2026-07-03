import {
  Column,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { UserDefaultRole } from '../enums/user-default-role.enum';

/** Persistence model for the `users` table. */
@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  id: string;

  @OneToOne(() => PlayerProfile, (profile) => profile.user)
  playerProfile: PlayerProfile | null;

  @OneToOne(() => CoachProfile, (profile) => profile.user)
  coachProfile: CoachProfile | null;

  @Column({ name: 'name', type: 'text' })
  name: string;

  @Column({ name: 'email', type: 'text', unique: true })
  email: string;

  /** Normalized handle without `@`; unique when set (partial index in DB). */
  @Column({ name: 'username', type: 'text', nullable: true })
  username: string | null;

  @Column({ name: 'birthdate', type: 'date' })
  birthdate: Date;

  @Column({ name: 'password', type: 'text' })
  password: string;

  @Column({ name: 'default_role', type: 'text', nullable: true })
  defaultRole: UserDefaultRole | null;

  @Column({ name: 'created_at', type: 'timestamp', nullable: true })
  createdAt: Date | null;

  @Column({ name: 'city', type: 'text', nullable: true })
  city: string | null;

  @Column({ name: 'state', type: 'varchar', length: 2, nullable: true })
  state: BrazilianState | null;

  @Column({ name: 'about', type: 'text', nullable: true })
  about: string | null;

  @Column({ name: 'is_banned', type: 'boolean', default: false })
  isBanned: boolean;
}
