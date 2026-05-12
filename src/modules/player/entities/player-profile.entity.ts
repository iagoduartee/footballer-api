import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

/** Persistence model for the `player_profiles` table. */
@Entity({ name: 'player_profiles' })
export class PlayerProfile {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @OneToOne(() => User, (user) => user.playerProfile, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'id' })
  user: User;

  @Column({ name: 'position', type: 'text', nullable: true })
  position: string | null;

  @Column({ name: 'foot', type: 'text', nullable: true })
  foot: string | null;

  @Column({ name: 'height', type: 'integer', nullable: true })
  height: number | null;

  @Column({
    name: 'is_available_for_offers',
    type: 'boolean',
    default: true,
  })
  isAvailableForOffers: boolean;
}
