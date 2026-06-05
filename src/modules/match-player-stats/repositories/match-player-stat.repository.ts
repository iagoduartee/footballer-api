import { MatchPlayerStat } from '../entities/match-player-stat.entity';

export abstract class MatchPlayerStatRepository {
  abstract create(stat: MatchPlayerStat): Promise<MatchPlayerStat>;
  abstract createMany(stats: MatchPlayerStat[]): Promise<MatchPlayerStat[]>;
  abstract saveMany(stats: MatchPlayerStat[]): Promise<MatchPlayerStat[]>;
  abstract findByMatchId(matchId: string): Promise<MatchPlayerStat[]>;
  abstract findByMatchIdAndPlayerId(
    matchId: string,
    playerId: string,
  ): Promise<MatchPlayerStat | null>;
  abstract findByMatchIdWhereDidPlay(matchId: string): Promise<MatchPlayerStat[]>;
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
}
