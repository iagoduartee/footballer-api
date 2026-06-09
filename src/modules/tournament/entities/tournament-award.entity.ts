import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { TournamentAwardType } from '../enums/tournament-award-type.enum';
import { Tournament } from './tournament.entity';

/** Persistence model for the `tournament_awards` table. */
@Entity({ name: 'tournament_awards' })
@Unique(['tournament', 'type'])
export class TournamentAward {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Tournament, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tournament_id', referencedColumnName: 'id' })
  tournament: Tournament;

  @ManyToOne(() => PlayerProfile, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile;

  @Column({ name: 'type', type: 'enum', enum: TournamentAwardType })
  type: TournamentAwardType;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
