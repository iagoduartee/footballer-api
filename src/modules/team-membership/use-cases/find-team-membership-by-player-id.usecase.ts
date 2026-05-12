import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamMembershipByPlayerDetailDto } from '../dto/team-membership-by-player-detail.dto';
import { mapTeamMembershipToByPlayerDetailDto } from '../mappers/map-team-membership-to-by-player-detail.mapper';
import { TeamMembershipRepository } from '../repositories/team-membership.repository';

@Injectable()
export class FindTeamMembershipByPlayerIdUseCase {
  constructor(
    private readonly teamMembershipRepository: TeamMembershipRepository,
  ) {}

  async execute(playerId: string): Promise<TeamMembershipByPlayerDetailDto> {
    const membership =
      await this.teamMembershipRepository.findActiveByPlayerId(playerId);

    if (!membership) {
      throw new NotFoundException('Team membership not found');
    }

    return mapTeamMembershipToByPlayerDetailDto(membership);
  }
}
