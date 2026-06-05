import { Injectable } from '@nestjs/common';
import { PlayerAchievement } from './entities/player-achievement.entity';
import { CreatePlayerAchievementsForFinishedMatchUseCase } from './use-cases/create-player-achievements-for-finished-match.usecase';
import {
  GetPlayerAchievementsByMatchIdUseCase,
  PlayerAchievementsByPlayerId,
} from './use-cases/get-player-achievements-by-match-id.usecase';

@Injectable()
export class PlayerAchievementService {
  constructor(
    private readonly createPlayerAchievementsForFinishedMatchUseCase: CreatePlayerAchievementsForFinishedMatchUseCase,
    private readonly getPlayerAchievementsByMatchIdUseCase: GetPlayerAchievementsByMatchIdUseCase,
  ) {}

  async createForFinishedMatch(matchId: string): Promise<PlayerAchievement[]> {
    return this.createPlayerAchievementsForFinishedMatchUseCase.execute(matchId);
  }

  async getByMatchIdGroupedByPlayerId(
    matchId: string,
  ): Promise<PlayerAchievementsByPlayerId> {
    return this.getPlayerAchievementsByMatchIdUseCase.execute(matchId);
  }
}
