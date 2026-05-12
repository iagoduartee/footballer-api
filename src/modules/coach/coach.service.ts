import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { TeamDetailWithPlayersDto } from '../team/dto/team-detail-with-players.dto';
import { TeamService } from '../team/team.service';
import { TeamInvitationDetailDto } from '../team-invitation/dto/team-invitation-detail.dto';
import { CreateCoachProfileDto } from './dto/create-coach-profile.dto';
import { CreateCoachTeamInvitationDto } from './dto/create-coach-team-invitation.dto';
import { CoachHomeDto } from './dto/coach-home.dto';
import { CoachProfileDetailDto } from './dto/coach-profile-detail.dto';
import { CreateCoachProfileUseCase } from './use-cases/create-coach-profile.usecase';
import { CreateTeamInvitationAsCoachUseCase } from './use-cases/create-team-invitation-as-coach.usecase';
import { FindCoachProfileByUserIdUseCase } from './use-cases/find-coach-profile-by-user-id.usecase';
import { GetCoachHomeUseCase } from './use-cases/get-coach-home.usecase';
import { GetTeamInvitationsAsCoachUseCase } from './use-cases/get-team-invitations-as-coach.usecase';
import { TeamInvitationWithTeamPlayerDetailDto } from '../team-invitation/dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitationStatus } from '../team-invitation/enums/team-invitation-status.enum';

@Injectable()
export class CoachService {
  constructor(
    private readonly createCoachProfileUseCase: CreateCoachProfileUseCase,
    private readonly createTeamInvitationAsCoachUseCase: CreateTeamInvitationAsCoachUseCase,
    private readonly findCoachProfileByUserIdUseCase: FindCoachProfileByUserIdUseCase,
    private readonly getCoachHomeUseCase: GetCoachHomeUseCase,
    private readonly getTeamInvitationsAsCoachUseCase: GetTeamInvitationsAsCoachUseCase,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
  ) {}

  async createCoachProfile(
    input: CreateCoachProfileDto,
  ): Promise<CoachProfileDetailDto> {
    return this.createCoachProfileUseCase.execute(input);
  }

  async findCoachProfileByUserId(
    userId: string,
  ): Promise<CoachProfileDetailDto> {
    return this.findCoachProfileByUserIdUseCase.execute(userId);
  }

  async getCoachHome(coachProfileId: string): Promise<CoachHomeDto> {
    return this.getCoachHomeUseCase.execute(coachProfileId);
  }

  async getMyTeamByCoachProfileId(
    coachProfileId: string,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.teamService.getMyTeamByCoachProfileId(coachProfileId);
  }

  async createTeamInvitationAsCoach(
    coachProfileId: string,
    input: CreateCoachTeamInvitationDto,
  ): Promise<TeamInvitationDetailDto> {
    return this.createTeamInvitationAsCoachUseCase.execute(
      coachProfileId,
      input,
    );
  }

  async getTeamInvitationsAsCoach(
    coachProfileId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    return this.getTeamInvitationsAsCoachUseCase.execute(
      coachProfileId,
      status,
    );
  }
}
