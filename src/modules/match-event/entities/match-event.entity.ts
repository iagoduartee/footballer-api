import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Match } from '../../match/entities/match.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';
import { MatchEventType } from '../enums/match-event-type.enum';

/** Persistence model for the `match_events` table. */
@Entity({ name: 'match_events' })
export class MatchEvent {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Match, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'match_id', referencedColumnName: 'id' })
  match: Match;

  @ManyToOne(() => Team, { nullable: false })
  @JoinColumn({ name: 'team_id', referencedColumnName: 'id' })
  team: Team;

  @ManyToOne(() => PlayerProfile, { nullable: false })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile;

  @Column({ name: 'type', type: 'varchar', length: 20 })
  type: MatchEventType;

  @Column({ name: 'minute', type: 'integer' })
  minute: number;

  @ManyToOne(() => PlayerProfile, { nullable: true })
  @JoinColumn({ name: 'related_player_id', referencedColumnName: 'id' })
  relatedPlayer: PlayerProfile | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
