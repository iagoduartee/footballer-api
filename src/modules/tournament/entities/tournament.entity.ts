import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { BrazilianState } from '../enums/brazilian-state.enum';
import { TournamentStatus } from '../enums/tournament-status.enum';

/** Persistence model for the `tournaments` table. */
@Entity({ name: 'tournaments' })
export class Tournament {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @Column({ name: 'name', type: 'text' })
  name: string;

  @Column({ name: 'description', type: 'text' })
  description: string;

  @Column({ name: 'city', type: 'text' })
  city: string;

  @Column({ name: 'state', type: 'varchar', length: 2 })
  state: BrazilianState;

  @Column({ name: 'start_date', type: 'timestamp' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'timestamp' })
  endDate: Date;

  @ManyToOne(() => CompetitionOrganizer, { nullable: false })
  @JoinColumn({ name: 'organizer_id', referencedColumnName: 'id' })
  organizer: CompetitionOrganizer;

  @Column({
    name: 'status',
    type: 'enum',
    enum: TournamentStatus,
    enumName: 'tournament_status',
    default: TournamentStatus.UPCOMING,
  })
  status: TournamentStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
