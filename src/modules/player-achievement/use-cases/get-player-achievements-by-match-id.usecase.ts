import { Injectable } from '@nestjs/common';
import { PlayerAchievement } from '../entities/player-achievement.entity';
import { PlayerAchievementRepository } from '../repositories/player-achievement.repository';

export type PlayerAchievementsByPlayerId = Map<string, PlayerAchievement[]>;

@Injectable()
export class GetPlayerAchievementsByMatchIdUseCase {
  constructor(
    private readonly playerAchievementRepository: PlayerAchievementRepository,
  ) {}

  async execute(matchId: string): Promise<PlayerAchievementsByPlayerId> {
    const achievements =
      await this.playerAchievementRepository.findByMatchId(matchId);
    const byPlayerId: PlayerAchievementsByPlayerId = new Map();
    for (const achievement of achievements) {
      const playerId = achievement.player.id;
      const existing = byPlayerId.get(playerId) ?? [];
      existing.push(achievement);
      byPlayerId.set(playerId, existing);
    }
    return byPlayerId;
  }
}
