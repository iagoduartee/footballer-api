import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { numericColumnTransformer } from '../../../common/database/numeric-column.transformer';
import { Match } from '../../match/entities/match.entity';
import { PlayerPosition } from '../../player/enums/player-position.enum';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';

/** Persistence model for the `match_player_stats` table. */
@Entity({ name: 'match_player_stats' })
export class MatchPlayerStat {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Match, { nullable: false })
  @JoinColumn({ name: 'match_id', referencedColumnName: 'id' })
  match: Match;

  @ManyToOne(() => PlayerProfile, { nullable: false })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile;

  @ManyToOne(() => Team, { nullable: false })
  @JoinColumn({ name: 'team_id', referencedColumnName: 'id' })
  team: Team;

  @Column({ name: 'did_play', type: 'boolean', default: false })
  didPlay: boolean;

  @Column({ name: 'goals', type: 'integer', default: 0 })
  goals: number;

  @Column({ name: 'assists', type: 'integer', default: 0 })
  assists: number;

  @Column({ name: 'yellow_cards', type: 'integer', default: 0 })
  yellowCards: number;

  @Column({ name: 'red_cards', type: 'integer', default: 0 })
  redCards: number;

  @Column({ name: 'is_mvp', type: 'boolean', default: false })
  isMvp: boolean;

  /** Position used to rate this row. Null when the profile had no recognized position. */
  @Column({ name: 'position', type: 'text', nullable: true })
  position: PlayerPosition | null;

  @Column({
    name: 'system_rating',
    type: 'numeric',
    nullable: true,
    transformer: numericColumnTransformer,
  })
  systemRating: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
