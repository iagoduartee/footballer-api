import { Injectable } from '@nestjs/common';
import { MatchPlayerStat } from './entities/match-player-stat.entity';
import { CreateMatchPlayerStatsForFinishedMatchUseCase } from './use-cases/create-match-player-stats-for-finished-match.usecase';
import { GetMatchPlayerStatsByMatchIdUseCase } from './use-cases/get-match-player-stats-by-match-id.usecase';

@Injectable()
export class MatchPlayerStatsService {
  constructor(
    private readonly createMatchPlayerStatsForFinishedMatchUseCase: CreateMatchPlayerStatsForFinishedMatchUseCase,
    private readonly getMatchPlayerStatsByMatchIdUseCase: GetMatchPlayerStatsByMatchIdUseCase,
  ) {}

  async createForFinishedMatch(matchId: string): Promise<MatchPlayerStat[]> {
    return this.createMatchPlayerStatsForFinishedMatchUseCase.execute(matchId);
  }

  async getByMatchId(matchId: string): Promise<MatchPlayerStat[]> {
    return this.getMatchPlayerStatsByMatchIdUseCase.execute(matchId);
  }
}
