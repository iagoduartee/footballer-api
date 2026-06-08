import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Match } from '../../match/entities/match.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';
import { FeedEventPriority } from '../enums/feed-event-priority.enum';
import { FeedEventType } from '../enums/feed-event-type.enum';

/** Persistence model for the `feed_items` table. */
@Entity({ name: 'feed_items' })
export class FeedItem {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  readonly id: string;

  @Column({ name: 'event_type', type: 'varchar', length: 50 })
  eventType: FeedEventType;

  @Column({ name: 'priority', type: 'varchar', length: 10, default: FeedEventPriority.MEDIUM })
  priority: FeedEventPriority;

  @Column({ name: 'source_key', type: 'varchar', length: 255, unique: true })
  sourceKey: string;

  @Column({ name: 'occurred_at', type: 'timestamp' })
  occurredAt: Date;

  @ManyToOne(() => PlayerProfile, { nullable: true })
  @JoinColumn({ name: 'player_id', referencedColumnName: 'id' })
  player: PlayerProfile | null;

  @ManyToOne(() => Team, { nullable: true })
  @JoinColumn({ name: 'team_id', referencedColumnName: 'id' })
  team: Team | null;

  @ManyToOne(() => Match, { nullable: true })
  @JoinColumn({ name: 'match_id', referencedColumnName: 'id' })
  match: Match | null;

  @Column({ name: 'payload', type: 'jsonb' })
  payload: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
