import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';

/** Persistence model for the `tournaments` table. */
@Entity({ name: 'tournaments' })
export class Tournament {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @Column({ name: 'name', type: 'text' })
  name: string;

  @ManyToOne(() => CompetitionOrganizer, { nullable: false })
  @JoinColumn({ name: 'organizer_id', referencedColumnName: 'id' })
  organizer: CompetitionOrganizer;
}
