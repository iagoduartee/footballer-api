import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { numericColumnTransformer } from '../../../common/database/numeric-column.transformer';
import { Match } from '../../match/entities/match.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';

/** Persistence model for the `post_match_experiences` table. */
@Entity({ name: 'post_match_experiences' })
export class PostMatchExperience {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => PlayerProfile, { nullable: false })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile;

  @ManyToOne(() => Match, { nullable: false })
  @JoinColumn({ name: 'match_id', referencedColumnName: 'id' })
  match: Match;

  @Column({
    name: 'previous_average_rating',
    type: 'numeric',
    nullable: true,
    transformer: numericColumnTransformer,
  })
  previousAverageRating: number | null;

  @Column({ name: 'seen_at', type: 'timestamp', nullable: true })
  seenAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
