import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

/** Persistence model for the `coach_profiles` table. */
@Entity({ name: 'coach_profiles' })
export class CoachProfile {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @OneToOne(() => User, (user) => user.coachProfile, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'id' })
  user: User;

  @Column({ name: 'license_level', type: 'text', nullable: true })
  licenseLevel: string | null;

  @Column({
    name: 'is_available_for_offers',
    type: 'boolean',
    default: true,
  })
  isAvailableForOffers: boolean;
}
