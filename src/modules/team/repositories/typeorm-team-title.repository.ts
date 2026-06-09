import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { TeamTitle } from '../entities/team-title.entity';
import { TeamTitleRepository } from './team-title.repository';

@Injectable()
export class TypeOrmTeamTitleRepository implements TeamTitleRepository {
  private readonly repository: Repository<TeamTitle>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(TeamTitle);
  }

  async create(title: TeamTitle): Promise<TeamTitle> {
    return this.repository.save(title);
  }

  async findByTournamentId(tournamentId: string): Promise<TeamTitle | null> {
    return this.repository.findOne({
      where: { tournament: { id: tournamentId } },
      relations: ['team', 'tournament'],
    });
  }
}
