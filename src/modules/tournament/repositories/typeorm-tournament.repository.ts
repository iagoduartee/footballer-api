import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Tournament } from '../entities/tournament.entity';
import { TournamentRepository } from './tournament.repository';

@Injectable()
export class TypeOrmTournamentRepository implements TournamentRepository {
  private readonly repository: Repository<Tournament>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(Tournament);
  }

  async findById(id: string): Promise<Tournament | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['organizer'],
    });
  }
}
