import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { User } from '../../user/entities/user.entity';

/** Persistence model for the `teams` table. */
@Entity({ name: 'teams' })
export class Team {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @Column({ name: 'name', type: 'text' })
  name: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'owner_user_id', referencedColumnName: 'id' })
  owner: User;

  @OneToOne(() => CoachProfile, {
    nullable: false,
  })
  @JoinColumn({ name: 'coach_id', referencedColumnName: 'id' })
  coach: CoachProfile;
}
