import { Injectable, NotFoundException } from '@nestjs/common';
import { PlayerProfileDetailDto } from '../dto/player-profile-detail.dto';
import { mapPlayerProfileToDetailDto } from '../mappers/map-player-profile-detail.mapper';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';

@Injectable()
export class FindPlayerProfileByUserIdUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
  ) {}

  async execute(userId: string): Promise<PlayerProfileDetailDto> {
    const profile = await this.playerProfileRepository.findByUserId(userId);

    if (!profile) {
      throw new NotFoundException('Player profile not found');
    }

    return mapPlayerProfileToDetailDto(profile);
  }
}
