import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

/** Persistence model for the `competition_organizers` table. */
@Entity({ name: 'competition_organizers' })
export class CompetitionOrganizer {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @Column({ name: 'name', type: 'text' })
  name: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'owner_user_id', referencedColumnName: 'id' })
  owner: User;
}
