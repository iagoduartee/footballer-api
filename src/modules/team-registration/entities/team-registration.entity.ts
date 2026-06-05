import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Team } from '../../team/entities/team.entity';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { RegistrationStatus } from '../enums/registration-status.enum';

/** Persistence model for the `team_registrations` table. */
@Entity({ name: 'team_registrations' })
export class TeamRegistration {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @ManyToOne(() => Tournament, { nullable: false })
  @JoinColumn({ name: 'tournament_id', referencedColumnName: 'id' })
  tournament: Tournament;

  @ManyToOne(() => Team, { nullable: false })
  @JoinColumn({ name: 'team_id', referencedColumnName: 'id' })
  team: Team;

  @Column({
    name: 'status',
    type: 'enum',
    enum: RegistrationStatus,
    enumName: 'registration_status',
    nullable: true,
  })
  status: RegistrationStatus | null;
}
