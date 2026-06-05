import { Injectable } from '@nestjs/common';
import { DataSource, Repository, SelectQueryBuilder } from 'typeorm';
import { escapeLikePattern } from '../../../common/database/escape-like-pattern';
import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';
import { DiscoverPlayersSort } from '../enums/discover-players-sort.enum';
import { PlayerProfile } from '../entities/player-profile.entity';
import {
  DiscoverPlayerProfileRow,
  DiscoverPlayerProfilesFilters,
  PlayerGlobalSearchRow,
  PlayerProfileRepository,
} from './player-profile.repository';

@Injectable()
export class TypeOrmPlayerProfileRepository implements PlayerProfileRepository {
  private readonly repository: Repository<PlayerProfile>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(PlayerProfile);
  }

  async create(profile: PlayerProfile): Promise<PlayerProfile> {
    return this.repository.save(profile);
  }

  async findById(id: string): Promise<PlayerProfile | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByUserId(userId: string): Promise<PlayerProfile | null> {
    return this.repository.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });
  }

  async searchByUserNameContains(
    fragment: string,
    limit: number,
  ): Promise<PlayerProfile[]> {
    const escaped = escapeLikePattern(fragment);
    return this.repository
      .createQueryBuilder('profile')
      .innerJoinAndSelect('profile.user', 'user')
      .where("user.name ILIKE :pattern ESCAPE '!'", {
        pattern: `%${escaped}%`,
      })
      .orderBy('user.name', 'ASC')
      .take(limit)
      .getMany();
  }

  async searchByNameForGlobal(
    fragment: string,
    limit: number,
  ): Promise<PlayerGlobalSearchRow[]> {
    const escaped = escapeLikePattern(fragment);
    const pattern = `%${escaped}%`;
    const startsWith = `${escaped}%`;
    const rows = await this.repository
      .createQueryBuilder('profile')
      .innerJoin('profile.user', 'user')
      .leftJoin(
        'team_memberships',
        'tm',
        'tm.player_id = profile.id AND tm.left_at IS NULL',
      )
      .leftJoin('teams', 'team', 'team.id = tm.team_id')
      .leftJoin('player_stats', 'stats', 'stats.player_id = profile.id')
      .where(
        "(user.name ILIKE :pattern ESCAPE '!' OR team.name ILIKE :pattern ESCAPE '!')",
        { pattern },
      )
      .select('profile.id', 'id')
      .addSelect('user.name', 'name')
      .addSelect('profile.position', 'position')
      .addSelect('stats.average_rating', 'averageRating')
      .addSelect('team.name', 'teamName')
      .addOrderBy(
        `CASE WHEN LOWER(user.name) = LOWER(:exact) THEN 0 WHEN user.name ILIKE :startsWith ESCAPE '!' THEN 1 WHEN user.name ILIKE :pattern ESCAPE '!' THEN 2 WHEN LOWER(team.name) = LOWER(:exact) THEN 3 WHEN team.name ILIKE :startsWith ESCAPE '!' THEN 4 ELSE 5 END`,
        'ASC',
      )
      .addOrderBy('user.name', 'ASC')
      .setParameter('exact', fragment)
      .setParameter('startsWith', startsWith)
      .take(limit)
      .getRawMany<{
        id: string;
        name: string;
        position: string | null;
        averageRating: string | null;
        teamName: string | null;
      }>();
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      position: row.position,
      averageRating:
        row.averageRating != null ? Number(row.averageRating) : null,
      teamName: row.teamName,
    }));
  }

  async discover(
    filters: DiscoverPlayerProfilesFilters,
    limit: number,
  ): Promise<DiscoverPlayerProfileRow[]> {
    const query = this.buildDiscoverQuery(filters);
    query
      .select('profile.id', 'id')
      .addSelect('user.name', 'name')
      .addSelect('profile.position', 'position')
      .addSelect('stats.average_rating', 'averageRating')
      .addSelect('COALESCE(stats.total_goals, 0)', 'totalGoals')
      .addSelect('COALESCE(stats.total_assists, 0)', 'totalAssists')
      .addSelect('profile.is_available_for_offers', 'isAvailableForOffers')
      .addSelect('user.birthdate', 'birthdate')
      .addSelect('user.city', 'city')
      .addSelect('user.state', 'state')
      .addSelect('team.name', 'teamName')
      .addSelect(
        `(SELECT COUNT(*)::int FROM player_achievements mvp WHERE mvp.player_id = profile.id AND mvp.achievement_type = :mvpType)`,
        'mvpCount',
      )
      .setParameter('mvpType', PlayerAchievementType.MATCH_MVP);
    this.applyDiscoverSort(query, filters.sort);
    const rows = await query.take(limit).getRawMany<DiscoverRawRow>();
    return rows.map((row) => mapDiscoverRawRow(row));
  }

  async countDiscover(filters: DiscoverPlayerProfilesFilters): Promise<number> {
    const query = this.buildDiscoverQuery(filters);
    const result = await query
      .select('COUNT(DISTINCT profile.id)', 'count')
      .getRawOne<{ count: string }>();
    return Number(result?.count ?? 0);
  }

  private buildDiscoverQuery(
    filters: DiscoverPlayerProfilesFilters,
  ): SelectQueryBuilder<PlayerProfile> {
    const query = this.repository.createQueryBuilder('profile');
    query.innerJoin('profile.user', 'user');
    query.leftJoin('player_stats', 'stats', 'stats.player_id = profile.id');
    query.leftJoin(
      'team_memberships',
      'tm',
      'tm.player_id = profile.id AND tm.left_at IS NULL',
    );
    query.leftJoin('teams', 'team', 'team.id = tm.team_id');
    this.applyDiscoverFilters(query, filters);
    return query;
  }

  private applyDiscoverFilters(
    query: SelectQueryBuilder<PlayerProfile>,
    filters: DiscoverPlayerProfilesFilters,
  ): void {
    if (filters.q) {
      const escaped = escapeLikePattern(filters.q);
      const pattern = `%${escaped}%`;
      query.andWhere(
        "(user.name ILIKE :pattern ESCAPE '!' OR team.name ILIKE :pattern ESCAPE '!')",
        { pattern },
      );
    }
    if (filters.positionLabels && filters.positionLabels.length > 0) {
      query.andWhere('LOWER(profile.position) IN (:...positionLabelsLower)', {
        positionLabelsLower: filters.positionLabels.map((label) =>
          label.toLowerCase(),
        ),
      });
    }
    if (filters.minRating != null) {
      query.andWhere('stats.average_rating >= :minRating', {
        minRating: filters.minRating,
      });
    }
    if (filters.minGoals != null) {
      query.andWhere('COALESCE(stats.total_goals, 0) >= :minGoals', {
        minGoals: filters.minGoals,
      });
    }
    if (filters.minAssists != null) {
      query.andWhere('COALESCE(stats.total_assists, 0) >= :minAssists', {
        minAssists: filters.minAssists,
      });
    }
    if (filters.minBirthdate) {
      query.andWhere('user.birthdate >= :minBirthdate', {
        minBirthdate: formatDateForPostgres(filters.minBirthdate),
      });
    }
    if (filters.city) {
      query.andWhere('LOWER(user.city) = LOWER(:city)', { city: filters.city });
    }
    if (filters.state) {
      query.andWhere('user.state = :state', { state: filters.state });
    }
    if (filters.isAvailableForOffers === true) {
      query.andWhere('profile.is_available_for_offers = true');
    }
    if (filters.onlyWithAchievements === true) {
      query.andWhere(
        `EXISTS (SELECT 1 FROM player_achievements ach WHERE ach.player_id = profile.id)`,
      );
    }
  }

  private applyDiscoverSort(
    query: SelectQueryBuilder<PlayerProfile>,
    sort: DiscoverPlayersSort,
  ): void {
    if (sort === DiscoverPlayersSort.RATING_ASC) {
      query.addOrderBy('stats.average_rating', 'ASC', 'NULLS LAST');
      query.addOrderBy('user.name', 'ASC');
      return;
    }
    if (sort === DiscoverPlayersSort.NAME_ASC) {
      query.addOrderBy('user.name', 'ASC');
      return;
    }
    query.addOrderBy('stats.average_rating', 'DESC', 'NULLS LAST');
    query.addOrderBy('user.name', 'ASC');
  }
}

type DiscoverRawRow = {
  id: string;
  name: string;
  position: string | null;
  averageRating: string | null;
  totalGoals: string;
  totalAssists: string;
  mvpCount: string;
  teamName: string | null;
  birthdate: string;
  city: string | null;
  state: string | null;
  isAvailableForOffers: boolean;
};

function mapDiscoverRawRow(row: DiscoverRawRow): DiscoverPlayerProfileRow {
  return {
    id: row.id,
    name: row.name,
    position: row.position,
    averageRating:
      row.averageRating != null ? Number(row.averageRating) : null,
    totalGoals: Number(row.totalGoals),
    totalAssists: Number(row.totalAssists),
    mvpCount: Number(row.mvpCount),
    teamName: row.teamName,
    birthdate: formatBirthdateFromRaw(row.birthdate),
    city: row.city,
    state: row.state as DiscoverPlayerProfileRow['state'],
    isAvailableForOffers: Boolean(row.isAvailableForOffers),
  };
}

function formatDateForPostgres(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatBirthdateFromRaw(raw: string | Date): string {
  if (typeof raw === 'string') {
    return raw.slice(0, 10);
  }
  return formatDateForPostgres(raw);
}
