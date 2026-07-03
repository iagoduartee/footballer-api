import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { TournamentRound } from '../entities/tournament-round.entity';
import { TournamentRoundRepository } from './tournament-round.repository';

@Injectable()
export class TypeOrmTournamentRoundRepository implements TournamentRoundRepository {
  private readonly repository: Repository<TournamentRound>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(TournamentRound);
  }

  async createMany(
    rounds: TournamentRound[],
    options?: RepositoryOptions,
  ): Promise<TournamentRound[]> {
    return getTypeOrmRepository(this.dataSource, TournamentRound, options).save(rounds);
  }

  async findByTournamentId(tournamentId: string): Promise<TournamentRound[]> {
    return this.repository.find({
      where: { tournament: { id: tournamentId } },
      order: { roundNumber: 'ASC' },
    });
  }
}
