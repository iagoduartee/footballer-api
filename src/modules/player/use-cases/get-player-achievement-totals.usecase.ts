import { Injectable } from '@nestjs/common';
import { PlayerAchievementRepository } from '../../player-achievement/repositories/player-achievement.repository';
import { PlayerPublicProfileAchievementTotalDto } from '../dto/player-public-profile-achievement-total.dto';
import { mapAchievementCountRowsToDtos } from '../mappers/map-achievement-count-rows-to-dtos';

@Injectable()
export class GetPlayerAchievementTotalsUseCase {
  constructor(
    private readonly playerAchievementRepository: PlayerAchievementRepository,
  ) {}

  async execute(
    playerProfileId: string,
  ): Promise<PlayerPublicProfileAchievementTotalDto[]> {
    const rows =
      await this.playerAchievementRepository.countByPlayerIdGroupByType(
        playerProfileId,
      );
    return mapAchievementCountRowsToDtos(rows);
  }
}
