import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { Match } from '../../match/entities/match.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';

/** Persistence model for the `player_evaluations` table. */
@Entity({ name: 'player_evaluations' })
export class PlayerEvaluation {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Match, { nullable: false })
  @JoinColumn({ name: 'match_id', referencedColumnName: 'id' })
  match: Match;

  @ManyToOne(() => PlayerProfile, { nullable: false })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile;

  @ManyToOne(() => CoachProfile, { nullable: false })
  @JoinColumn({ name: 'coach_id', referencedColumnName: 'id' })
  coach: CoachProfile;

  @ManyToOne(() => Team, { nullable: false })
  @JoinColumn({ name: 'team_id', referencedColumnName: 'id' })
  team: Team;

  @Column({ name: 'technical_score', type: 'numeric', nullable: true })
  technicalScore: number | null;

  @Column({ name: 'tactical_score', type: 'numeric', nullable: true })
  tacticalScore: number | null;

  @Column({ name: 'physical_score', type: 'numeric', nullable: true })
  physicalScore: number | null;

  @Column({ name: 'teamplay_score', type: 'numeric', nullable: true })
  teamplayScore: number | null;

  @Column({ name: 'overall_score', type: 'numeric', nullable: true })
  overallScore: number | null;
}
