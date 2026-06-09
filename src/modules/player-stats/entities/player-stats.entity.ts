import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import { numericColumnTransformer } from '../../../common/database/numeric-column.transformer';
import { PlayerProfile } from '../../player/entities/player-profile.entity';

/** Persistence model for the `player_stats` table. */
@Entity({ name: 'player_stats' })
export class PlayerStats {
  @PrimaryColumn('uuid', { name: 'player_id' })
  playerId: string;

  @OneToOne(() => PlayerProfile, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile;

  @Column({ name: 'total_goals', type: 'integer', default: 0 })
  totalGoals: number;

  @Column({ name: 'total_assists', type: 'integer', default: 0 })
  totalAssists: number;

  @Column({ name: 'matches_played', type: 'integer', default: 0 })
  matchesPlayed: number;

  @Column({
    name: 'rating_sum',
    type: 'numeric',
    default: 0,
    transformer: numericColumnTransformer,
  })
  ratingSum: number;

  @Column({ name: 'rating_count', type: 'integer', default: 0 })
  ratingCount: number;

  @Column({
    name: 'average_rating',
    type: 'numeric',
    nullable: true,
    transformer: numericColumnTransformer,
  })
  averageRating: number | null;

  @Column({
    name: 'best_rating',
    type: 'numeric',
    nullable: true,
    transformer: numericColumnTransformer,
  })
  bestRating: number | null;

  @Column({
    name: 'scouting_score',
    type: 'numeric',
    nullable: true,
    transformer: numericColumnTransformer,
  })
  scoutingScore: number | null;

  @Column({ name: 'last_updated_at', type: 'timestamp', nullable: true })
  lastUpdatedAt: Date | null;
}
