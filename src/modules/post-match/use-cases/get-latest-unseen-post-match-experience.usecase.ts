import { Injectable } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { GetPlayerAchievementsByMatchIdUseCase } from '../../player-achievement/use-cases/get-player-achievements-by-match-id.usecase';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { PostMatchExperienceDto } from '../dto/post-match-experience.dto';
import { PostMatchExperienceRepository } from '../repositories/post-match-experience.repository';
import { BuildPostMatchExperienceDtoUseCase } from './build-post-match-experience-dto.usecase';

@Injectable()
export class GetLatestUnseenPostMatchExperienceUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly postMatchExperienceRepository: PostMatchExperienceRepository,
    private readonly buildPostMatchExperienceDtoUseCase: BuildPostMatchExperienceDtoUseCase,
  ) {}

  async executeByUserId(userId: string): Promise<PostMatchExperienceDto | null> {
    const player = await this.playerProfileRepository.findByUserId(userId);
    if (!player) {
      return null;
    }
    const experience =
      await this.postMatchExperienceRepository.findLatestUnseenByPlayerId(
        player.id,
      );
    if (!experience) {
      return null;
    }
    return this.buildPostMatchExperienceDtoUseCase.execute(
      experience.id,
      player.id,
    );
  }
}
