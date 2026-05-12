import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TeamMembershipDetailDto } from '../dto/team-membership-detail.dto';
import { mapTeamMembershipToDetailDto } from '../mappers/map-team-membership-to-detail.mapper';
import { TeamMembershipRepository } from '../repositories/team-membership.repository';

@Injectable()
export class LeaveTeamMembershipUseCase {
  constructor(
    private readonly teamMembershipRepository: TeamMembershipRepository,
  ) {}

  async execute(playerId: string): Promise<TeamMembershipDetailDto> {
    const active = await this.teamMembershipRepository.findActiveByPlayerId(
      playerId,
    );

    if (active) {
      active.leftAt = new Date();
      const saved = await this.teamMembershipRepository.save(active);
      return mapTeamMembershipToDetailDto(saved);
    }

    const anyMembership = await this.teamMembershipRepository.findByPlayerId(
      playerId,
    );

    if (anyMembership) {
      throw new BadRequestException('Player already left the team');
    }

    throw new NotFoundException('Team membership not found');
  }
}
