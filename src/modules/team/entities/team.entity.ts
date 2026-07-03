import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { User } from '../../user/entities/user.entity';

/** Persistence model for the `teams` table. */
@Entity({ name: 'teams' })
export class Team {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @Column({ name: 'name', type: 'text' })
  name: string;

  @Column({ name: 'city', type: 'text', nullable: true })
  city: string | null;

  @Column({ name: 'state', type: 'varchar', length: 2, nullable: true })
  state: BrazilianState | null;

  @Column({ name: 'about', type: 'text', nullable: true })
  about: string | null;

  @Column({ name: 'primary_color', type: 'varchar', length: 7, nullable: true })
  primaryColor: string | null;

  @Column({ name: 'secondary_color', type: 'varchar', length: 7, nullable: true })
  secondaryColor: string | null;

  @Column({ name: 'accent_color', type: 'varchar', length: 7, nullable: true })
  accentColor: string | null;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'owner_user_id', referencedColumnName: 'id' })
  owner: User;

  @OneToOne(() => CoachProfile, {
    nullable: false,
  })
  @JoinColumn({ name: 'coach_id', referencedColumnName: 'id' })
  coach: CoachProfile;
}
