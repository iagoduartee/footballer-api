import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Team } from '../../team/entities/team.entity';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { TournamentRound } from '../../tournament/entities/tournament-round.entity';
import { MatchStatus } from '../enums/match-status.enum';

/** Persistence model for the `matches` table. */
@Entity({ name: 'matches' })
export class Match {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Tournament, { nullable: false })
  @JoinColumn({ name: 'tournament_id', referencedColumnName: 'id' })
  tournament: Tournament;

  @ManyToOne(() => Team, { nullable: false })
  @JoinColumn({ name: 'team_a_id', referencedColumnName: 'id' })
  teamA: Team;

  @ManyToOne(() => Team, { nullable: false })
  @JoinColumn({ name: 'team_b_id', referencedColumnName: 'id' })
  teamB: Team;

  @ManyToOne(() => TournamentRound, { nullable: true })
  @JoinColumn({ name: 'round_id', referencedColumnName: 'id' })
  round: TournamentRound | null;

  @Column({ name: 'match_date', type: 'timestamp', nullable: true })
  matchDate: Date | null;

  @Column({ name: 'location', type: 'text', nullable: true })
  location: string | null;

  @Column({ name: 'team_a_score', type: 'integer', nullable: true })
  teamAScore: number | null;

  @Column({ name: 'team_b_score', type: 'integer', nullable: true })
  teamBScore: number | null;

  @Column({
    name: 'status',
    type: 'enum',
    enum: MatchStatus,
    enumName: 'match_status',
    nullable: true,
  })
  status: MatchStatus | null;
}
