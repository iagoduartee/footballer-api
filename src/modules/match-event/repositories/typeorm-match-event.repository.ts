import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { MatchEvent } from '../entities/match-event.entity';
import { MatchEventRepository } from './match-event.repository';

@Injectable()
export class TypeOrmMatchEventRepository implements MatchEventRepository {
  private readonly repository: Repository<MatchEvent>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(MatchEvent);
  }

  async createMany(events: MatchEvent[]): Promise<MatchEvent[]> {
    if (events.length === 0) {
      return [];
    }
    return this.repository.save(events);
  }

  async findByMatchId(matchId: string): Promise<MatchEvent[]> {
    return this.repository.find({
      where: { match: { id: matchId } },
      relations: [
        'team',
        'player',
        'player.user',
        'relatedPlayer',
        'relatedPlayer.user',
      ],
      order: { minute: 'ASC', createdAt: 'ASC' },
    });
  }
}
