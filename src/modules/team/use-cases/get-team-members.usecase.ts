import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamMembershipByTeamDetailDto } from '../../team-membership/dto/team-membership-by-team-detail.dto';
import { mapTeamMembershipToByTeamDetailDto } from '../../team-membership/mappers/map-team-membership-to-by-team-detail.mapper';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { TeamRepository } from '../repositories/team.repository';

@Injectable()
export class GetTeamMembersUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
  ) {}

  async execute(teamId: string): Promise<TeamMembershipByTeamDetailDto[]> {
    const team = await this.teamRepository.findById(teamId);

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const memberships =
      await this.teamMembershipRepository.findAllByTeamId(teamId);

    return memberships.map((m) => mapTeamMembershipToByTeamDetailDto(m));
  }
}
