import { Injectable, NotFoundException } from '@nestjs/common';
import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { PlayerMeProfileDto } from '../dto/player-me-profile.dto';
import { mapPlayerProfileToDetailDto } from '../mappers/map-player-profile-detail.mapper';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';

@Injectable()
export class GetMyPlayerProfileUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
  ) {}

  async execute(playerProfileId: string): Promise<PlayerMeProfileDto> {
    const player = await this.playerProfileRepository.findById(playerProfileId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    const activeMembership =
      await this.teamMembershipRepository.findActiveByPlayerId(player.id);

    const dto = new PlayerMeProfileDto();
    dto.player = mapPlayerProfileToDetailDto(player);
    dto.team = activeMembership
      ? mapTeamToSummaryDto(activeMembership.team)
      : null;

    return dto;
  }
}
