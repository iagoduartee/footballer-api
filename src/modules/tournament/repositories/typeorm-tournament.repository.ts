import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { escapeLikePattern } from '../../../common/database/escape-like-pattern';
import { Tournament } from '../entities/tournament.entity';
import { TournamentStatus } from '../enums/tournament-status.enum';
import {
  PaginatedTournamentsResult,
  TournamentGlobalSearchRow,
  TournamentRepository,
} from './tournament.repository';
import { BrazilianState } from '../enums/brazilian-state.enum';

@Injectable()
export class TypeOrmTournamentRepository implements TournamentRepository {
  private readonly repository: Repository<Tournament>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(Tournament);
  }

  async create(tournament: Tournament): Promise<Tournament> {
    return this.repository.save(tournament);
  }

  async save(tournament: Tournament): Promise<Tournament> {
    return this.repository.save(tournament);
  }

  async findById(id: string): Promise<Tournament | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['organizer', 'championTeam'],
    });
  }

  async findByOrganizerId(organizerId: string): Promise<Tournament[]> {
    return this.repository.find({
      where: { organizer: { id: organizerId } },
      relations: ['organizer'],
      order: { name: 'ASC' },
    });
  }

  async findInProgressByOrganizerId(
    organizerId: string,
  ): Promise<Tournament | null> {
    return this.repository.findOne({
      where: {
        organizer: { id: organizerId },
        status: TournamentStatus.IN_PROGRESS,
      },
      relations: ['organizer'],
      order: { startDate: 'DESC' },
    });
  }

  async searchUpcoming(
    filters: { name?: string; city?: string; state?: BrazilianState },
    limit: number,
  ): Promise<Tournament[]> {
    const query = this.repository
      .createQueryBuilder('tournament')
      .innerJoinAndSelect('tournament.organizer', 'organizer')
      .where('tournament.status = :status', { status: TournamentStatus.UPCOMING });

    if (filters.name) {
      const escapedName = escapeLikePattern(filters.name);
      query.andWhere("tournament.name ILIKE :name ESCAPE '!'", {
        name: `%${escapedName}%`,
      });
    }

    if (filters.city) {
      query.andWhere('LOWER(tournament.city) = LOWER(:city)', {
        city: filters.city,
      });
    }

    if (filters.state) {
      query.andWhere('tournament.state = :state', { state: filters.state });
    }

    return query.orderBy('tournament.name', 'ASC').take(limit).getMany();
  }

  async searchByNameForGlobal(
    fragment: string,
    limit: number,
  ): Promise<TournamentGlobalSearchRow[]> {
    const escaped = escapeLikePattern(fragment);
    const pattern = `%${escaped}%`;
    const startsWith = `${escaped}%`;
    const rows = await this.repository
      .createQueryBuilder('tournament')
      .where("tournament.name ILIKE :pattern ESCAPE '!'", { pattern })
      .select('tournament.id', 'id')
      .addSelect('tournament.name', 'name')
      .addSelect('tournament.city', 'city')
      .addSelect('tournament.state', 'state')
      .addSelect('tournament.status', 'status')
      .addOrderBy(
        `CASE WHEN LOWER(tournament.name) = LOWER(:exact) THEN 0 WHEN tournament.name ILIKE :startsWith ESCAPE '!' THEN 1 ELSE 2 END`,
        'ASC',
      )
      .addOrderBy('tournament.name', 'ASC')
      .setParameter('exact', fragment)
      .setParameter('startsWith', startsWith)
      .take(limit)
      .getRawMany<TournamentGlobalSearchRow>();
    return rows;
  }

  async listForGlobal(limit: number): Promise<TournamentGlobalSearchRow[]> {
    return this.repository
      .createQueryBuilder('tournament')
      .select('tournament.id', 'id')
      .addSelect('tournament.name', 'name')
      .addSelect('tournament.city', 'city')
      .addSelect('tournament.state', 'state')
      .addSelect('tournament.status', 'status')
      .orderBy('tournament.name', 'ASC')
      .take(limit)
      .getRawMany<TournamentGlobalSearchRow>();
  }

  async countAll(): Promise<number> {
    return this.repository.count();
  }

  async countByStatus(status: TournamentStatus): Promise<number> {
    return this.repository.count({ where: { status } });
  }

  async listPaginated(
    page: number,
    limit: number,
    status?: TournamentStatus,
  ): Promise<PaginatedTournamentsResult> {
    const qb = this.repository
      .createQueryBuilder('tournament')
      .innerJoin('tournament.organizer', 'organizer')
      .select('tournament.id', 'id')
      .addSelect('tournament.name', 'name')
      .addSelect('tournament.city', 'city')
      .addSelect('tournament.state', 'state')
      .addSelect('tournament.status', 'status')
      .addSelect('organizer.id', 'organizerId')
      .addSelect('organizer.name', 'organizerName')
      .addSelect('tournament.created_at', 'createdAt');

    if (status) {
      qb.andWhere('tournament.status = :status', { status });
    }

    const total = await qb.getCount();
    const items = await qb
      .orderBy('tournament.created_at', 'DESC')
      .addOrderBy('tournament.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getRawMany<PaginatedTournamentsResult['items'][number]>();

    return { items, total };
  }
}
