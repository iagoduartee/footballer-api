import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { MatchEvent } from '../entities/match-event.entity';
import { MatchEventRepository } from './match-event.repository';

@Injectable()
export class TypeOrmMatchEventRepository implements MatchEventRepository {
  private readonly repository: Repository<MatchEvent>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(MatchEvent);
  }

  async createMany(
    events: MatchEvent[],
    options?: RepositoryOptions,
  ): Promise<MatchEvent[]> {
    if (events.length === 0) {
      return [];
    }
    return getTypeOrmRepository(this.dataSource, MatchEvent, options).save(
      events,
    );
  }

  async findByMatchId(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<MatchEvent[]> {
    return getTypeOrmRepository(this.dataSource, MatchEvent, options).find({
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
