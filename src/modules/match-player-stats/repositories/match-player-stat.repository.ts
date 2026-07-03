import { RepositoryOptions } from '../../../common/database/repository-options';
import { MatchPlayerStat } from '../entities/match-player-stat.entity';
import { TournamentHighlightPlayerRow } from '../types/tournament-highlight-player-row.type';
import { TournamentPlayerParticipantRow } from '../types/tournament-player-participant-row.type';
import { TournamentRankingRow } from '../types/tournament-ranking-row.type';
import { TournamentTeamCardTotalsRow } from '../types/tournament-team-card-totals-row.type';
import {
  PlayerMediaCardTeamRow,
  PlayerTeamStatsRow,
} from '../types/player-team-stats-row.type';

export abstract class MatchPlayerStatRepository {
  abstract create(
    stat: MatchPlayerStat,
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat>;
  abstract createMany(
    stats: MatchPlayerStat[],
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat[]>;
  abstract saveMany(
    stats: MatchPlayerStat[],
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat[]>;
  abstract findByMatchId(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat[]>;
  abstract findByMatchIdAndPlayerId(
    matchId: string,
    playerId: string,
  ): Promise<MatchPlayerStat | null>;
  abstract findByMatchIdWhereDidPlay(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<MatchPlayerStat[]>;
  abstract findByMatchIdWhereIsMvp(matchId: string): Promise<MatchPlayerStat | null>;
  abstract findByMatchIdAndTeamIdWhereDidPlay(
    matchId: string,
    teamId: string,
  ): Promise<MatchPlayerStat[]>;
  abstract findRecentFinishedByPlayerIdWhereDidPlay(
    playerId: string,
    limit: number,
  ): Promise<MatchPlayerStat[]>;
  abstract findFinishedByPlayerIdWhereDidPlay(
    playerId: string,
  ): Promise<MatchPlayerStat[]>;
  abstract listFinishedByPlayerIdWhereDidPlayPage(params: {
    playerId: string;
    limit: number;
    cursorMatchDate: Date | null;
    cursorId: string | null;
  }): Promise<MatchPlayerStat[]>;
  abstract countMvpsByCoachId(coachProfileId: string): Promise<number>;
  abstract findAverageSystemRatingByCoachId(
    coachProfileId: string,
  ): Promise<number | null>;
  abstract findTopScorersByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<TournamentRankingRow[]>;
  abstract findTopAssistsByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<TournamentRankingRow[]>;
  abstract findTopMvpsByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<TournamentRankingRow[]>;
  abstract findTopRatingsByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<TournamentRankingRow[]>;
  abstract findLatestMvpByTournamentId(
    tournamentId: string,
  ): Promise<TournamentHighlightPlayerRow | null>;
  abstract findTopPerformanceByTournamentId(
    tournamentId: string,
  ): Promise<TournamentHighlightPlayerRow | null>;
  abstract findDistinctPlayersByTournamentId(
    tournamentId: string,
  ): Promise<TournamentPlayerParticipantRow[]>;
  abstract hasPlayerPlayedInTournament(
    playerId: string,
    tournamentId: string,
  ): Promise<boolean>;
  abstract findPlayerTeamInTournament(
    playerId: string,
    tournamentId: string,
  ): Promise<{ teamId: string; teamName: string } | null>;
  abstract findTeamCardTotalsByTournamentId(
    tournamentId: string,
  ): Promise<TournamentTeamCardTotalsRow[]>;
  abstract findMediaCardTeamsByPlayerId(
    playerId: string,
  ): Promise<PlayerMediaCardTeamRow[]>;
  abstract aggregateStatsByPlayerIdAndTeamId(
    playerId: string,
    teamId: string,
  ): Promise<PlayerTeamStatsRow | null>;
}
