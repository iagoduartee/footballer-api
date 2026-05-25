import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Match } from '../entities/match.entity';
import { MatchRepository } from './match.repository';

@Injectable()
export class TypeOrmMatchRepository implements MatchRepository {
  private readonly repository: Repository<Match>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(Match);
  }

  async findById(id: string): Promise<Match | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['tournament', 'teamA', 'teamB'],
    });
  }
}
