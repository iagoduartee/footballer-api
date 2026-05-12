import { Injectable } from '@nestjs/common';
import { TeamMembershipByPlayerDetailDto } from './dto/team-membership-by-player-detail.dto';
import { TeamMembershipByTeamDetailDto } from './dto/team-membership-by-team-detail.dto';
import { TeamMembershipDetailDto } from './dto/team-membership-detail.dto';
import { FindAllTeamMembershipsByTeamIdUseCase } from './use-cases/find-all-team-memberships-by-team-id.usecase';
import { FindTeamMembershipByPlayerIdUseCase } from './use-cases/find-team-membership-by-player-id.usecase';
import { LeaveTeamMembershipUseCase } from './use-cases/leave-team-membership.usecase';

@Injectable()
export class TeamMembershipService {
  constructor(
    private readonly findAllTeamMembershipsByTeamIdUseCase: FindAllTeamMembershipsByTeamIdUseCase,
    private readonly findTeamMembershipByPlayerIdUseCase: FindTeamMembershipByPlayerIdUseCase,
    private readonly leaveTeamMembershipUseCase: LeaveTeamMembershipUseCase,
  ) {}

  async getAllByTeamId(teamId: string): Promise<TeamMembershipByTeamDetailDto[]> {
    return this.findAllTeamMembershipsByTeamIdUseCase.execute(teamId);
  }

  async getByPlayerId(
    playerId: string,
  ): Promise<TeamMembershipByPlayerDetailDto> {
    return this.findTeamMembershipByPlayerIdUseCase.execute(playerId);
  }

  async leaveByPlayerId(playerId: string): Promise<TeamMembershipDetailDto> {
    return this.leaveTeamMembershipUseCase.execute(playerId);
  }
}
