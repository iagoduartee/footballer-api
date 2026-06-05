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
import { PlayerAchievementType } from '../enums/player-achievement-type.enum';

/** Persistence model for the `player_achievements` table. */
@Entity({ name: 'player_achievements' })
export class PlayerAchievement {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => PlayerProfile, { nullable: false })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile;

  @ManyToOne(() => Match, { nullable: false })
  @JoinColumn({ name: 'match_id', referencedColumnName: 'id' })
  match: Match;

  @Column({ name: 'achievement_type', type: 'varchar', length: 50 })
  achievementType: PlayerAchievementType;

  @Column({ name: 'value', type: 'integer', nullable: true })
  value: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
