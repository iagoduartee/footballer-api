import { Injectable } from '@nestjs/common';
import { TeamMembershipByTeamDetailDto } from '../dto/team-membership-by-team-detail.dto';
import { mapTeamMembershipToByTeamDetailDto } from '../mappers/map-team-membership-to-by-team-detail.mapper';
import { TeamMembershipRepository } from '../repositories/team-membership.repository';

@Injectable()
export class FindAllTeamMembershipsByTeamIdUseCase {
  constructor(
    private readonly teamMembershipRepository: TeamMembershipRepository,
  ) {}

  async execute(teamId: string): Promise<TeamMembershipByTeamDetailDto[]> {
    const memberships = await this.teamMembershipRepository.findAllByTeamId(
      teamId,
    );

    return memberships.map((membership) =>
      mapTeamMembershipToByTeamDetailDto(membership),
    );
  }
}
