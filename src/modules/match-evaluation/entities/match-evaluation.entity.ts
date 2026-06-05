import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { Match } from '../../match/entities/match.entity';

/** Persistence model for the `match_evaluations` table. */
@Entity({ name: 'match_evaluations' })
export class MatchEvaluation {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Match, { nullable: false })
  @JoinColumn({ name: 'match_id', referencedColumnName: 'id' })
  match: Match;

  @ManyToOne(() => CoachProfile, { nullable: false })
  @JoinColumn({ name: 'coach_profile_id', referencedColumnName: 'id' })
  coach: CoachProfile;

  @Column({ name: 'is_submitted', type: 'boolean', default: false })
  isSubmitted: boolean;

  @Column({ name: 'submitted_at', type: 'timestamp', nullable: true })
  submittedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
