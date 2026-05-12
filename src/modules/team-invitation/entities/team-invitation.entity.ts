import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';

/** Persistence model for the `team_invitations` table. */
@Entity({ name: 'team_invitations' })
export class TeamInvitation {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Team, { nullable: false })
  @JoinColumn({ name: 'team_id', referencedColumnName: 'id' })
  team: Team;

  @ManyToOne(() => PlayerProfile, { nullable: false })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile;

  @Column({
    name: 'status',
    type: 'enum',
    enum: TeamInvitationStatus,
    enumName: 'invitation_status',
    nullable: true,
  })
  status: TeamInvitationStatus | null;

  @Column({ name: 'created_at', type: 'timestamp', nullable: true })
  createdAt: Date | null;

  @Column({ name: 'responded_at', type: 'timestamp', nullable: true })
  respondedAt: Date | null;

  @Column({ name: 'message', type: 'text', nullable: true })
  message: string | null;
}
