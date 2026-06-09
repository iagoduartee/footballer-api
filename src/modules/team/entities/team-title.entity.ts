import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { Team } from './team.entity';

/** Persistence model for the `team_titles` table. */
@Entity({ name: 'team_titles' })
@Unique(['team', 'tournament'])
export class TeamTitle {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Team, { nullable: false })
  @JoinColumn({ name: 'team_id', referencedColumnName: 'id' })
  team: Team;

  @ManyToOne(() => Tournament, { nullable: false })
  @JoinColumn({ name: 'tournament_id', referencedColumnName: 'id' })
  tournament: Tournament;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
