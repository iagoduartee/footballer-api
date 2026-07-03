import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { escapeLikePattern } from '../../../common/database/escape-like-pattern';
import { Team } from '../entities/team.entity';
import { TeamGlobalSearchRow, TeamRepository } from './team.repository';

@Injectable()
export class TypeOrmTeamRepository implements TeamRepository {
  private readonly repository: Repository<Team>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(Team);
  }

  async create(team: Team): Promise<Team> {
    return this.repository.save(team);
  }

  async save(team: Team): Promise<Team> {
    return this.repository.save(team);
  }

  async findAll(): Promise<Team[]> {
    return this.repository.find({
      relations: ['owner', 'coach', 'coach.user'],
    });
  }

  async findById(id: string): Promise<Team | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['owner', 'coach', 'coach.user'],
    });
  }

  async findByCoachId(coachId: string): Promise<Team | null> {
    return this.repository.findOne({
      where: { coach: { id: coachId } },
      relations: ['owner', 'coach', 'coach.user'],
    });
  }

  async searchByNameForGlobal(
    fragment: string,
    limit: number,
  ): Promise<TeamGlobalSearchRow[]> {
    const escaped = escapeLikePattern(fragment);
    const pattern = `%${escaped}%`;
    const startsWith = `${escaped}%`;
    const rows = await this.repository
      .createQueryBuilder('team')
      .where("team.name ILIKE :pattern ESCAPE '!'", { pattern })
      .select('team.id', 'id')
      .addSelect('team.name', 'name')
      .addSelect('team.city', 'city')
      .addSelect('team.state', 'state')
      .addOrderBy(
        `CASE WHEN LOWER(team.name) = LOWER(:exact) THEN 0 WHEN team.name ILIKE :startsWith ESCAPE '!' THEN 1 ELSE 2 END`,
        'ASC',
      )
      .addOrderBy('team.name', 'ASC')
      .setParameter('exact', fragment)
      .setParameter('startsWith', startsWith)
      .take(limit)
      .getRawMany<TeamGlobalSearchRow>();
    return rows;
  }

  async listForGlobal(limit: number): Promise<TeamGlobalSearchRow[]> {
    return this.repository
      .createQueryBuilder('team')
      .select('team.id', 'id')
      .addSelect('team.name', 'name')
      .addSelect('team.city', 'city')
      .addSelect('team.state', 'state')
      .orderBy('team.name', 'ASC')
      .take(limit)
      .getRawMany<TeamGlobalSearchRow>();
  }
}
