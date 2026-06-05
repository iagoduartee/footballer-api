import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { escapeLikePattern } from '../../../common/database/escape-like-pattern';
import { CoachProfile } from '../entities/coach-profile.entity';
import {
  CoachGlobalSearchRow,
  CoachProfileRepository,
} from './coach-profile.repository';

@Injectable()
export class TypeOrmCoachProfileRepository implements CoachProfileRepository {
  private readonly repository: Repository<CoachProfile>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(CoachProfile);
  }

  async create(profile: CoachProfile): Promise<CoachProfile> {
    return this.repository.save(profile);
  }

  async findById(id: string): Promise<CoachProfile | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByUserId(userId: string): Promise<CoachProfile | null> {
    return this.repository.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });
  }

  async searchByNameForGlobal(
    fragment: string,
    limit: number,
  ): Promise<CoachGlobalSearchRow[]> {
    const escaped = escapeLikePattern(fragment);
    const pattern = `%${escaped}%`;
    const startsWith = `${escaped}%`;
    const rows = await this.repository
      .createQueryBuilder('coach')
      .innerJoin('coach.user', 'user')
      .leftJoin('teams', 'team', 'team.coach_id = coach.id')
      .where(
        "(user.name ILIKE :pattern ESCAPE '!' OR team.name ILIKE :pattern ESCAPE '!')",
        { pattern },
      )
      .select('coach.id', 'id')
      .addSelect('user.name', 'name')
      .addSelect('team.name', 'currentTeamName')
      .addOrderBy(
        `CASE WHEN LOWER(user.name) = LOWER(:exact) THEN 0 WHEN user.name ILIKE :startsWith ESCAPE '!' THEN 1 WHEN user.name ILIKE :pattern ESCAPE '!' THEN 2 WHEN LOWER(team.name) = LOWER(:exact) THEN 3 WHEN team.name ILIKE :startsWith ESCAPE '!' THEN 4 ELSE 5 END`,
        'ASC',
      )
      .addOrderBy('user.name', 'ASC')
      .setParameter('exact', fragment)
      .setParameter('startsWith', startsWith)
      .take(limit)
      .getRawMany<CoachGlobalSearchRow>();
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      currentTeamName: row.currentTeamName ?? null,
    }));
  }

  async listForGlobal(limit: number): Promise<CoachGlobalSearchRow[]> {
    const rows = await this.repository
      .createQueryBuilder('coach')
      .innerJoin('coach.user', 'user')
      .leftJoin('teams', 'team', 'team.coach_id = coach.id')
      .select('coach.id', 'id')
      .addSelect('user.name', 'name')
      .addSelect('team.name', 'currentTeamName')
      .orderBy('user.name', 'ASC')
      .take(limit)
      .getRawMany<CoachGlobalSearchRow>();
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      currentTeamName: row.currentTeamName ?? null,
    }));
  }
}
