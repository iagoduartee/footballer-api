import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';

/** Persistence model for the `team_memberships` table. */
@Entity({ name: 'team_memberships' })
export class TeamMembership {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Team, { nullable: false })
  @JoinColumn({ name: 'team_id', referencedColumnName: 'id' })
  team: Team;

  @ManyToOne(() => PlayerProfile, { nullable: false })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile;

  @Column({ name: 'joined_at', type: 'timestamp', nullable: true })
  joinedAt: Date | null;

  @Column({ name: 'left_at', type: 'timestamp', nullable: true })
  leftAt: Date | null;
}
