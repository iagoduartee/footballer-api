import {
  Column,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';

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

  @Column({ name: 'created_at', type: 'timestamp', nullable: true })
  createdAt: Date | null;
}
