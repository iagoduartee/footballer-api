import { Injectable } from '@nestjs/common';
import {
  DataSource,
  IsNull,
  LessThanOrEqual,
  Not,
  Repository,
} from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { Match } from '../entities/match.entity';
import { MatchStatus } from '../enums/match-status.enum';
import { MatchRepository } from './match.repository';

@Injectable()
export class TypeOrmMatchRepository implements MatchRepository {
  private readonly repository: Repository<Match>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(Match);
  }

  async create(match: Match, options?: RepositoryOptions): Promise<Match> {
    return getTypeOrmRepository(this.dataSource, Match, options).save(match);
  }

  async createMany(matches: Match[], options?: RepositoryOptions): Promise<Match[]> {
    return getTypeOrmRepository(this.dataSource, Match, options).save(matches);
  }

  async save(match: Match, options?: RepositoryOptions): Promise<Match> {
    return getTypeOrmRepository(this.dataSource, Match, options).save(match);
  }

  async findById(id: string, options?: RepositoryOptions): Promise<Match | null> {
    return getTypeOrmRepository(this.dataSource, Match, options).findOne({
      where: { id },
      relations: [
        'tournament',
        'tournament.organizer',
        'round',
        'teamA',
        'teamA.coach',
        'teamA.coach.user',
        'teamB',
        'teamB.coach',
        'teamB.coach.user',
      ],
    });
  }

  async findAllByTournamentId(tournamentId: string): Promise<Match[]> {
    return this.repository.find({
      where: { tournament: { id: tournamentId } },
      relations: [
        'tournament',
        'round',
        'teamA',
        'teamA.coach',
        'teamA.coach.user',
        'teamB',
        'teamB.coach',
        'teamB.coach.user',
      ],
      order: {
        round: { roundNumber: 'ASC' },
        matchDate: 'ASC',
      },
    });
  }

  async findUpcomingByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<Match[]> {
    return this.repository.find({
      where: {
        tournament: { id: tournamentId },
        status: MatchStatus.CREATED,
      },
      relations: ['tournament', 'teamA', 'teamA.coach', 'teamB', 'teamB.coach'],
      order: { matchDate: 'ASC' },
      take: limit,
    });
  }

  async findRecentByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<Match[]> {
    return this.repository.find({
      where: {
        tournament: { id: tournamentId },
        status: MatchStatus.FINISHED,
        matchDate: LessThanOrEqual(new Date()),
        teamAScore: Not(IsNull()),
        teamBScore: Not(IsNull()),
      },
      relations: ['tournament', 'teamA', 'teamA.coach', 'teamB', 'teamB.coach'],
      order: { matchDate: 'DESC' },
      take: limit,
    });
  }

  async findFinishedByCoachId(coachProfileId: string): Promise<Match[]> {
    return this.repository
      .createQueryBuilder('match')
      .innerJoinAndSelect('match.tournament', 'tournament')
      .innerJoinAndSelect('match.teamA', 'teamA')
      .innerJoinAndSelect('teamA.coach', 'teamACoach')
      .innerJoinAndSelect('match.teamB', 'teamB')
      .innerJoinAndSelect('teamB.coach', 'teamBCoach')
      .where('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('match.team_a_score IS NOT NULL')
      .andWhere('match.team_b_score IS NOT NULL')
      .andWhere(
        '(teamA.coach_id = :coachProfileId OR teamB.coach_id = :coachProfileId)',
        { coachProfileId },
      )
      .orderBy('match.match_date', 'DESC')
      .getMany();
  }

  async findRecentByTeamId(teamId: string, limit: number): Promise<Match[]> {
    return this.repository
      .createQueryBuilder('match')
      .innerJoinAndSelect('match.tournament', 'tournament')
      .innerJoinAndSelect('match.teamA', 'teamA')
      .innerJoinAndSelect('match.teamB', 'teamB')
      .where('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('match.team_a_score IS NOT NULL')
      .andWhere('match.team_b_score IS NOT NULL')
      .andWhere('(teamA.id = :teamId OR teamB.id = :teamId)', { teamId })
      .orderBy('match.matchDate', 'DESC')
      .take(limit)
      .getMany();
  }

  async findUpcomingByTeamId(teamId: string, limit: number): Promise<Match[]> {
    return this.repository
      .createQueryBuilder('match')
      .innerJoinAndSelect('match.tournament', 'tournament')
      .innerJoinAndSelect('match.teamA', 'teamA')
      .innerJoinAndSelect('match.teamB', 'teamB')
      .where('match.status = :status', { status: MatchStatus.CREATED })
      .andWhere('(teamA.id = :teamId OR teamB.id = :teamId)', { teamId })
      .orderBy('match.matchDate', 'ASC', 'NULLS LAST')
      .take(limit)
      .getMany();
  }

  async countByTournamentIds(
    tournamentIds: string[],
  ): Promise<Map<string, number>> {
    if (tournamentIds.length === 0) {
      return new Map();
    }
    const rows = await this.repository
      .createQueryBuilder('match')
      .select('match.tournament_id', 'tournamentId')
      .addSelect('COUNT(*)', 'count')
      .where('match.tournament_id IN (:...tournamentIds)', { tournamentIds })
      .groupBy('match.tournament_id')
      .getRawMany<{ tournamentId: string; count: string }>();
    const counts = new Map<string, number>();
    for (const tournamentId of tournamentIds) {
      counts.set(tournamentId, 0);
    }
    for (const row of rows) {
      counts.set(row.tournamentId, Number(row.count));
    }
    return counts;
  }

  async countByTournamentIdAndStatus(
    tournamentId: string,
    status: MatchStatus,
  ): Promise<number> {
    return this.repository.count({
      where: {
        tournament: { id: tournamentId },
        status,
      },
    });
  }

  async countUnresolvedByTournamentId(tournamentId: string): Promise<number> {
    return this.repository
      .createQueryBuilder('match')
      .where('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere(
        `(match.status IS NULL OR match.status NOT IN (:...resolvedStatuses))
         AND NOT (
           match.team_a_score IS NOT NULL
           AND match.team_b_score IS NOT NULL
           AND (match.status IS NULL OR match.status = :createdStatus)
         )`,
        {
          resolvedStatuses: [MatchStatus.FINISHED, MatchStatus.CANCELLED],
          createdStatus: MatchStatus.CREATED,
        },
      )
      .getCount();
  }

  async cancelUnresolvedByTournamentId(tournamentId: string): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .update(Match)
      .set({ status: MatchStatus.CANCELLED })
      .where('tournament_id = :tournamentId', { tournamentId })
      .andWhere(
        `(status IS NULL OR status NOT IN (:...resolvedStatuses))`,
        {
          resolvedStatuses: [MatchStatus.FINISHED, MatchStatus.CANCELLED],
        },
      )
      .execute();
    return result.affected ?? 0;
  }
}
