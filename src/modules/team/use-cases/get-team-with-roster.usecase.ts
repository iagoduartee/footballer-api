import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { TeamDetailWithPlayersDto } from '../dto/team-detail-with-players.dto';
import { mapTeamDetailWithPlayersDto } from '../mappers/map-team-detail-with-players.mapper';
import { TeamRepository } from '../repositories/team.repository';

@Injectable()
export class GetTeamWithRosterUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
  ) {}

  async execute(teamId: string): Promise<TeamDetailWithPlayersDto> {
    const team = await this.teamRepository.findById(teamId);

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const memberships =
      await this.teamMembershipRepository.findAllByTeamId(teamId);

    return mapTeamDetailWithPlayersDto(team, memberships);
  }
}
