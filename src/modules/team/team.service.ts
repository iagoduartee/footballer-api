import { Injectable } from '@nestjs/common';
import { TeamMembershipByTeamDetailDto } from '../team-membership/dto/team-membership-by-team-detail.dto';
import { CreateTeamAsCoachDto } from './dto/create-team-as-coach.dto';
import { TeamCreatedDto } from './dto/team-created.dto';
import { TeamDetailDto } from './dto/team-detail.dto';
import { TeamDetailWithPlayersDto } from './dto/team-detail-with-players.dto';
import { UpdateTeamBrandingAsCoachDto } from './dto/update-team-branding-as-coach.dto';
import { CreateTeamUseCase } from './use-cases/create-team.usecase';
import { FindAllTeamsUseCase } from './use-cases/find-all-teams.usecase';
import { GetMyTeamByCoachProfileIdUseCase } from './use-cases/get-my-team-by-coach-profile-id.usecase';
import { GetMyTeamUseCase } from './use-cases/get-my-team.usecase';
import { GetTeamMembersUseCase } from './use-cases/get-team-members.usecase';
import { GetTeamWithRosterUseCase } from './use-cases/get-team-with-roster.usecase';
import { UpdateTeamBrandingAsCoachUseCase } from './use-cases/update-team-branding-as-coach.usecase';

@Injectable()
export class TeamService {
  constructor(
    private readonly createTeamUseCase: CreateTeamUseCase,
    private readonly findAllTeamsUseCase: FindAllTeamsUseCase,
    private readonly getMyTeamUseCase: GetMyTeamUseCase,
    private readonly getMyTeamByCoachProfileIdUseCase: GetMyTeamByCoachProfileIdUseCase,
    private readonly getTeamMembersUseCase: GetTeamMembersUseCase,
    private readonly getTeamWithRosterUseCase: GetTeamWithRosterUseCase,
    private readonly updateTeamBrandingAsCoachUseCase: UpdateTeamBrandingAsCoachUseCase,
  ) {}

  async createTeamAsCoachByUserId(
    userId: string,
    input: CreateTeamAsCoachDto,
  ): Promise<TeamCreatedDto> {
    return this.createTeamUseCase.executeForCoachUser(userId, input);
  }

  async getAllTeams(): Promise<TeamDetailDto[]> {
    return this.findAllTeamsUseCase.execute();
  }

  async getMyTeamByPlayerProfileId(
    playerProfileId: string,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.getMyTeamUseCase.execute(playerProfileId);
  }

  async getMyTeamByPlayerUserId(
    userId: string,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.getMyTeamUseCase.executeByUserId(userId);
  }

  async getMyTeamByCoachProfileId(
    coachProfileId: string,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.getMyTeamByCoachProfileIdUseCase.execute(coachProfileId);
  }

  async getMembersByTeamId(
    teamId: string,
  ): Promise<TeamMembershipByTeamDetailDto[]> {
    return this.getTeamMembersUseCase.execute(teamId);
  }

  async getTeamWithRoster(teamId: string): Promise<TeamDetailWithPlayersDto> {
    return this.getTeamWithRosterUseCase.execute(teamId);
  }

  async updateTeamBrandingAsCoachByUserId(
    userId: string,
    input: UpdateTeamBrandingAsCoachDto,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.updateTeamBrandingAsCoachUseCase.executeByUserId(userId, input);
  }
}
