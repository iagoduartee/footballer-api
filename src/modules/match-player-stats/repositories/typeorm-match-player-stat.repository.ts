import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchPlayerStat } from '../entities/match-player-stat.entity';
import { TournamentHighlightPlayerRow } from '../types/tournament-highlight-player-row.type';
import { TournamentPlayerParticipantRow } from '../types/tournament-player-participant-row.type';
import { TournamentRankingRow } from '../types/tournament-ranking-row.type';
import { TournamentTeamCardTotalsRow } from '../types/tournament-team-card-totals-row.type';
import {
  PlayerMediaCardTeamRow,
  PlayerTeamStatsRow,
} from '../types/player-team-stats-row.type';
import { MatchPlayerStatRepository } from './match-player-stat.repository';

@Injectable()
export class TypeOrmMatchPlayerStatRepository
  implements MatchPlayerStatRepository
{
  private readonly repository: Repository<MatchPlayerStat>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(MatchPlayerStat);
  }

  async create(
    stat: MatchPlayerStat,
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat> {
    return getTypeOrmRepository(this.dataSource, MatchPlayerStat, options).save(
      stat,
    );
  }

  async createMany(
    stats: MatchPlayerStat[],
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat[]> {
    if (stats.length === 0) {
      return [];
    }
    return getTypeOrmRepository(this.dataSource, MatchPlayerStat, options).save(
      stats,
    );
  }

  async saveMany(
    stats: MatchPlayerStat[],
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat[]> {
    if (stats.length === 0) {
      return [];
    }
    return getTypeOrmRepository(this.dataSource, MatchPlayerStat, options).save(
      stats,
    );
  }

  async findByMatchId(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat[]> {
    return getTypeOrmRepository(this.dataSource, MatchPlayerStat, options).find({
      where: { match: { id: matchId } },
      relations: ['match', 'player', 'team'],
    });
  }

  async findByMatchIdAndPlayerId(
    matchId: string,
    playerId: string,
  ): Promise<MatchPlayerStat | null> {
    return this.repository.findOne({
      where: {
        match: { id: matchId },
        player: { id: playerId },
      },
      relations: ['match', 'player', 'player.user', 'team'],
    });
  }

  async findByMatchIdWhereDidPlay(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat[]> {
    return getTypeOrmRepository(this.dataSource, MatchPlayerStat, options).find({
      where: {
        match: { id: matchId },
        didPlay: true,
      },
      relations: ['player', 'player.user', 'team'],
    });
  }

  async findByMatchIdWhereIsMvp(matchId: string): Promise<MatchPlayerStat | null> {
    return this.repository.findOne({
      where: {
        match: { id: matchId },
        isMvp: true,
      },
      relations: ['player', 'player.user', 'team'],
    });
  }

  async findByMatchIdAndTeamIdWhereDidPlay(
    matchId: string,
    teamId: string,
  ): Promise<MatchPlayerStat[]> {
    return this.repository.find({
      where: {
        match: { id: matchId },
        team: { id: teamId },
        didPlay: true,
      },
      relations: ['player', 'player.user', 'team'],
    });
  }

  async findRecentFinishedByPlayerIdWhereDidPlay(
    playerId: string,
    limit: number,
  ): Promise<MatchPlayerStat[]> {
    return this.buildFinishedByPlayerIdWhereDidPlayQuery(playerId)
      .take(limit)
      .getMany();
  }

  async findFinishedByPlayerIdWhereDidPlay(
    playerId: string,
  ): Promise<MatchPlayerStat[]> {
    return this.buildFinishedByPlayerIdWhereDidPlayQuery(playerId).getMany();
  }

  async listFinishedByPlayerIdWhereDidPlayPage(params: {
    playerId: string;
    limit: number;
    cursorMatchDate: Date | null;
    cursorId: string | null;
  }): Promise<MatchPlayerStat[]> {
    const query = this.buildFinishedByPlayerIdWhereDidPlayQuery(
      params.playerId,
    );
    if (params.cursorMatchDate && params.cursorId) {
      query.andWhere(
        '(match.matchDate < :cursorMatchDate OR (match.matchDate = :cursorMatchDate AND stat.id < :cursorId))',
        {
          cursorMatchDate: params.cursorMatchDate,
          cursorId: params.cursorId,
        },
      );
    }
    return query.take(params.limit).getMany();
  }

  async countMvpsByCoachId(coachProfileId: string): Promise<number> {
    return this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.team', 'team')
      .where('stat.is_mvp = :isMvp', { isMvp: true })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .andWhere('team.coach_id = :coachProfileId', { coachProfileId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .getCount();
  }

  async findAverageSystemRatingByCoachId(
    coachProfileId: string,
  ): Promise<number | null> {
    const row = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.team', 'team')
      .select('AVG(stat.system_rating)', 'average')
      .where('stat.did_play = :didPlay', { didPlay: true })
      .andWhere('stat.system_rating IS NOT NULL')
      .andWhere('team.coach_id = :coachProfileId', { coachProfileId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .getRawOne<{ average: string | null }>();
    if (!row?.average) {
      return null;
    }
    const average = Number(row.average);
    if (Number.isNaN(average)) {
      return null;
    }
    return Math.round(average * 10) / 10;
  }

  async findTopScorersByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<TournamentRankingRow[]> {
    const rows = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.player', 'player')
      .innerJoin('player.user', 'playerUser')
      .innerJoin('stat.team', 'team')
      .select('stat.player_id', 'playerId')
      .addSelect('playerUser.name', 'playerName')
      .addSelect('player.position', 'position')
      .addSelect('team.id', 'teamId')
      .addSelect('team.name', 'teamName')
      .addSelect('SUM(stat.goals)', 'value')
      .where('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .groupBy('stat.player_id')
      .addGroupBy('playerUser.name')
      .addGroupBy('player.position')
      .addGroupBy('team.id')
      .addGroupBy('team.name')
      .having('SUM(stat.goals) > 0')
      .orderBy('value', 'DESC')
      .addOrderBy('playerUser.name', 'ASC')
      .limit(limit)
      .getRawMany<{
        playerId: string;
        playerName: string;
        position: string | null;
        teamId: string;
        teamName: string;
        value: string;
      }>();
    return rows.map((row) => this.mapTournamentRankingRow(row));
  }

  async findTopAssistsByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<TournamentRankingRow[]> {
    const rows = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.player', 'player')
      .innerJoin('player.user', 'playerUser')
      .innerJoin('stat.team', 'team')
      .select('stat.player_id', 'playerId')
      .addSelect('playerUser.name', 'playerName')
      .addSelect('player.position', 'position')
      .addSelect('team.id', 'teamId')
      .addSelect('team.name', 'teamName')
      .addSelect('SUM(stat.assists)', 'value')
      .where('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .groupBy('stat.player_id')
      .addGroupBy('playerUser.name')
      .addGroupBy('player.position')
      .addGroupBy('team.id')
      .addGroupBy('team.name')
      .having('SUM(stat.assists) > 0')
      .orderBy('value', 'DESC')
      .addOrderBy('playerUser.name', 'ASC')
      .limit(limit)
      .getRawMany<{
        playerId: string;
        playerName: string;
        position: string | null;
        teamId: string;
        teamName: string;
        value: string;
      }>();
    return rows.map((row) => this.mapTournamentRankingRow(row));
  }

  async findTopMvpsByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<TournamentRankingRow[]> {
    const rows = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.player', 'player')
      .innerJoin('player.user', 'playerUser')
      .innerJoin('stat.team', 'team')
      .select('stat.player_id', 'playerId')
      .addSelect('playerUser.name', 'playerName')
      .addSelect('player.position', 'position')
      .addSelect('team.id', 'teamId')
      .addSelect('team.name', 'teamName')
      .addSelect('SUM(CASE WHEN stat.is_mvp THEN 1 ELSE 0 END)', 'value')
      .where('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .groupBy('stat.player_id')
      .addGroupBy('playerUser.name')
      .addGroupBy('player.position')
      .addGroupBy('team.id')
      .addGroupBy('team.name')
      .having('SUM(CASE WHEN stat.is_mvp THEN 1 ELSE 0 END) > 0')
      .orderBy('value', 'DESC')
      .addOrderBy('playerUser.name', 'ASC')
      .limit(limit)
      .getRawMany<{
        playerId: string;
        playerName: string;
        position: string | null;
        teamId: string;
        teamName: string;
        value: string;
      }>();
    return rows.map((row) => this.mapTournamentRankingRow(row));
  }

  async findTopRatingsByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<TournamentRankingRow[]> {
    const rows = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.player', 'player')
      .innerJoin('player.user', 'playerUser')
      .innerJoin('stat.team', 'team')
      .select('stat.player_id', 'playerId')
      .addSelect('playerUser.name', 'playerName')
      .addSelect('player.position', 'position')
      .addSelect('team.id', 'teamId')
      .addSelect('team.name', 'teamName')
      .addSelect('AVG(stat.system_rating)', 'value')
      .where('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .andWhere('stat.system_rating IS NOT NULL')
      .groupBy('stat.player_id')
      .addGroupBy('playerUser.name')
      .addGroupBy('player.position')
      .addGroupBy('team.id')
      .addGroupBy('team.name')
      .orderBy('value', 'DESC')
      .addOrderBy('playerUser.name', 'ASC')
      .limit(limit)
      .getRawMany<{
        playerId: string;
        playerName: string;
        position: string | null;
        teamId: string;
        teamName: string;
        value: string;
      }>();
    return rows.map((row) => ({
      playerId: row.playerId,
      playerName: row.playerName,
      position: row.position,
      teamId: row.teamId,
      teamName: row.teamName,
      value: Math.round(Number(row.value) * 10) / 10,
    }));
  }

  async findLatestMvpByTournamentId(
    tournamentId: string,
  ): Promise<TournamentHighlightPlayerRow | null> {
    const stat = await this.repository
      .createQueryBuilder('stat')
      .innerJoinAndSelect('stat.match', 'match')
      .innerJoinAndSelect('match.teamA', 'teamA')
      .innerJoinAndSelect('match.teamB', 'teamB')
      .innerJoinAndSelect('stat.player', 'player')
      .innerJoinAndSelect('player.user', 'playerUser')
      .innerJoinAndSelect('stat.team', 'team')
      .where('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('stat.is_mvp = :isMvp', { isMvp: true })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .orderBy('match.matchDate', 'DESC')
      .addOrderBy('stat.id', 'DESC')
      .getOne();
    if (!stat) {
      return null;
    }
    return this.mapHighlightPlayerRow(stat);
  }

  async findTopPerformanceByTournamentId(
    tournamentId: string,
  ): Promise<TournamentHighlightPlayerRow | null> {
    const stat = await this.repository
      .createQueryBuilder('stat')
      .innerJoinAndSelect('stat.match', 'match')
      .innerJoinAndSelect('match.teamA', 'teamA')
      .innerJoinAndSelect('match.teamB', 'teamB')
      .innerJoinAndSelect('stat.player', 'player')
      .innerJoinAndSelect('player.user', 'playerUser')
      .innerJoinAndSelect('stat.team', 'team')
      .where('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .andWhere('stat.system_rating IS NOT NULL')
      .orderBy('stat.system_rating', 'DESC')
      .addOrderBy('match.matchDate', 'DESC')
      .addOrderBy('stat.id', 'DESC')
      .getOne();
    if (!stat || stat.systemRating === null) {
      return null;
    }
    return this.mapHighlightPlayerRow(stat);
  }

  private mapTournamentRankingRow(row: {
    playerId: string;
    playerName: string;
    position: string | null;
    teamId: string;
    teamName: string;
    value: string;
  }): TournamentRankingRow {
    return {
      playerId: row.playerId,
      playerName: row.playerName,
      position: row.position,
      teamId: row.teamId,
      teamName: row.teamName,
      value: Number(row.value),
    };
  }

  private mapHighlightPlayerRow(stat: MatchPlayerStat): TournamentHighlightPlayerRow {
    const match = stat.match;
    const scoreA = match.teamAScore ?? 0;
    const scoreB = match.teamBScore ?? 0;
    return {
      playerId: stat.player.id,
      playerName: stat.player.user.name,
      teamId: stat.team.id,
      teamName: stat.team.name,
      rating: stat.systemRating ?? 0,
      matchLabel: `${match.teamA.name} ${scoreA}–${scoreB} ${match.teamB.name}`,
      occurredAt: match.matchDate ?? stat.createdAt,
    };
  }

  async findDistinctPlayersByTournamentId(
    tournamentId: string,
  ): Promise<TournamentPlayerParticipantRow[]> {
    const rows = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.player', 'player')
      .innerJoin('player.user', 'playerUser')
      .innerJoin('stat.team', 'team')
      .select('stat.player_id', 'playerId')
      .addSelect('playerUser.name', 'playerName')
      .addSelect('team.id', 'teamId')
      .addSelect('team.name', 'teamName')
      .where('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .groupBy('stat.player_id')
      .addGroupBy('playerUser.name')
      .addGroupBy('team.id')
      .addGroupBy('team.name')
      .orderBy('team.name', 'ASC')
      .addOrderBy('playerUser.name', 'ASC')
      .getRawMany<TournamentPlayerParticipantRow>();
    return rows;
  }

  async hasPlayerPlayedInTournament(
    playerId: string,
    tournamentId: string,
  ): Promise<boolean> {
    const count = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .where('stat.player_id = :playerId', { playerId })
      .andWhere('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .getCount();
    return count > 0;
  }

  async findPlayerTeamInTournament(
    playerId: string,
    tournamentId: string,
  ): Promise<{ teamId: string; teamName: string } | null> {
    const row = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.team', 'team')
      .select('team.id', 'teamId')
      .addSelect('team.name', 'teamName')
      .addSelect('COUNT(*)', 'matchCount')
      .where('stat.player_id = :playerId', { playerId })
      .andWhere('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .groupBy('team.id')
      .addGroupBy('team.name')
      .orderBy('"matchCount"', 'DESC')
      .limit(1)
      .getRawOne<{ teamId: string; teamName: string }>();
    return row ?? null;
  }

  async findTeamCardTotalsByTournamentId(
    tournamentId: string,
  ): Promise<TournamentTeamCardTotalsRow[]> {
    const rows = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.team', 'team')
      .select('team.id', 'teamId')
      .addSelect('COALESCE(SUM(stat.yellow_cards), 0)', 'yellowCards')
      .addSelect('COALESCE(SUM(stat.red_cards), 0)', 'redCards')
      .where('match.tournament_id = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .groupBy('team.id')
      .getRawMany<{ teamId: string; yellowCards: string; redCards: string }>();
    return rows.map((row) => ({
      teamId: row.teamId,
      yellowCards: Number(row.yellowCards),
      redCards: Number(row.redCards),
    }));
  }

  async findMediaCardTeamsByPlayerId(
    playerId: string,
  ): Promise<PlayerMediaCardTeamRow[]> {
    const rows = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .innerJoin('stat.team', 'team')
      .select('team.id', 'teamId')
      .addSelect('team.name', 'teamName')
      .addSelect('team.primary_color', 'primaryColor')
      .addSelect('team.secondary_color', 'secondaryColor')
      .addSelect('team.accent_color', 'accentColor')
      .addSelect('COUNT(*)', 'matchesPlayed')
      .where('stat.player_id = :playerId', { playerId })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('match.team_a_score IS NOT NULL')
      .andWhere('match.team_b_score IS NOT NULL')
      .groupBy('team.id')
      .addGroupBy('team.name')
      .addGroupBy('team.primary_color')
      .addGroupBy('team.secondary_color')
      .addGroupBy('team.accent_color')
      .orderBy('"matchesPlayed"', 'DESC')
      .addOrderBy('team.name', 'ASC')
      .getRawMany<{
        teamId: string;
        teamName: string;
        primaryColor: string | null;
        secondaryColor: string | null;
        accentColor: string | null;
        matchesPlayed: string;
      }>();
    return rows.map((row) => ({
      teamId: row.teamId,
      teamName: row.teamName,
      primaryColor: row.primaryColor,
      secondaryColor: row.secondaryColor,
      accentColor: row.accentColor,
      matchesPlayed: Number(row.matchesPlayed),
    }));
  }

  async aggregateStatsByPlayerIdAndTeamId(
    playerId: string,
    teamId: string,
  ): Promise<PlayerTeamStatsRow | null> {
    const row = await this.repository
      .createQueryBuilder('stat')
      .innerJoin('stat.match', 'match')
      .select('COUNT(*)', 'matchesPlayed')
      .addSelect('COALESCE(SUM(stat.goals), 0)', 'totalGoals')
      .addSelect('COALESCE(SUM(stat.assists), 0)', 'totalAssists')
      .addSelect('COALESCE(SUM(CASE WHEN stat.is_mvp THEN 1 ELSE 0 END), 0)', 'mvpCount')
      .addSelect('COALESCE(SUM(stat.system_rating), 0)', 'ratingSum')
      .addSelect(
        'COALESCE(SUM(CASE WHEN stat.system_rating IS NOT NULL THEN 1 ELSE 0 END), 0)',
        'ratingCount',
      )
      .addSelect('MAX(stat.system_rating)', 'bestRating')
      .where('stat.player_id = :playerId', { playerId })
      .andWhere('stat.team_id = :teamId', { teamId })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('match.team_a_score IS NOT NULL')
      .andWhere('match.team_b_score IS NOT NULL')
      .getRawOne<{
        matchesPlayed: string;
        totalGoals: string;
        totalAssists: string;
        mvpCount: string;
        ratingSum: string;
        ratingCount: string;
        bestRating: string | null;
      }>();
    if (!row || Number(row.matchesPlayed) === 0) {
      return null;
    }
    const ratingCount = Number(row.ratingCount);
    const ratingSum = Number(row.ratingSum);
    return {
      matchesPlayed: Number(row.matchesPlayed),
      totalGoals: Number(row.totalGoals),
      totalAssists: Number(row.totalAssists),
      mvpCount: Number(row.mvpCount),
      averageRating:
        ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(2)) : null,
      bestRating: row.bestRating != null ? Number(row.bestRating) : null,
    };
  }

  private buildFinishedByPlayerIdWhereDidPlayQuery(playerId: string) {
    return this.repository
      .createQueryBuilder('stat')
      .innerJoinAndSelect('stat.match', 'match')
      .innerJoinAndSelect('match.tournament', 'tournament')
      .innerJoinAndSelect('match.teamA', 'teamA')
      .innerJoinAndSelect('match.teamB', 'teamB')
      .innerJoinAndSelect('stat.team', 'team')
      .where('stat.player_id = :playerId', { playerId })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('match.team_a_score IS NOT NULL')
      .andWhere('match.team_b_score IS NOT NULL')
      .orderBy('match.matchDate', 'DESC');
  }
}
