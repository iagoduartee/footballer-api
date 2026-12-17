import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { CreateTeamAsCoachDto } from '../team/dto/create-team-as-coach.dto';
import { UpdateTeamBrandingAsCoachDto } from '../team/dto/update-team-branding-as-coach.dto';
import { TeamCreatedDto } from '../team/dto/team-created.dto';
import { TeamDetailWithPlayersDto } from '../team/dto/team-detail-with-players.dto';
import { TeamService } from '../team/team.service';
import { TeamInvitationDetailDto } from '../team-invitation/dto/team-invitation-detail.dto';
import { CreateCoachProfileDto } from './dto/create-coach-profile.dto';
import { CreateCoachTeamInvitationDto } from './dto/create-coach-team-invitation.dto';
import { CoachHomeDto } from './dto/coach-home.dto';
import { CoachMeProfileDto } from './dto/coach-me-profile.dto';
import { CoachProfileDetailDto } from './dto/coach-profile-detail.dto';
import { CoachPublicProfileDto } from './dto/coach-public-profile.dto';
import { CreateCoachProfileUseCase } from './use-cases/create-coach-profile.usecase';
import { CreateTeamInvitationAsCoachUseCase } from './use-cases/create-team-invitation-as-coach.usecase';
import { FindCoachProfileByUserIdUseCase } from './use-cases/find-coach-profile-by-user-id.usecase';
import { CoachMatchEvaluationDetailDto } from './dto/coach-match-evaluation-detail.dto';
import { CoachMatchEvaluationListItemDto } from './dto/coach-match-evaluation-list-item.dto';
import { GetCoachHomeUseCase } from './use-cases/get-coach-home.usecase';
import { GetMyCoachProfileUseCase } from './use-cases/get-my-coach-profile.usecase';
import { GetPublicCoachProfileUseCase } from './use-cases/get-public-coach-profile.usecase';
import { GetMatchEvaluationDetailAsCoachUseCase } from './use-cases/get-match-evaluation-detail-as-coach.usecase';
import { GetMatchEvaluationsAsCoachUseCase } from './use-cases/get-match-evaluations-as-coach.usecase';
import { GetTeamInvitationsAsCoachUseCase } from './use-cases/get-team-invitations-as-coach.usecase';
import { SubmitMatchEvaluationAsCoachUseCase } from './use-cases/submit-match-evaluation-as-coach.usecase';
import { SubmitMatchEvaluationAsCoachDto } from './dto/submit-match-evaluation-as-coach.dto';
import { TeamInvitationWithTeamPlayerDetailDto } from '../team-invitation/dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitationStatus } from '../team-invitation/enums/team-invitation-status.enum';

@Injectable()
export class CoachService {
  constructor(
    private readonly createCoachProfileUseCase: CreateCoachProfileUseCase,
    private readonly createTeamInvitationAsCoachUseCase: CreateTeamInvitationAsCoachUseCase,
    private readonly findCoachProfileByUserIdUseCase: FindCoachProfileByUserIdUseCase,
    private readonly getCoachHomeUseCase: GetCoachHomeUseCase,
    private readonly getMyCoachProfileUseCase: GetMyCoachProfileUseCase,
    private readonly getPublicCoachProfileUseCase: GetPublicCoachProfileUseCase,
    private readonly getMatchEvaluationDetailAsCoachUseCase: GetMatchEvaluationDetailAsCoachUseCase,
    private readonly getMatchEvaluationsAsCoachUseCase: GetMatchEvaluationsAsCoachUseCase,
    private readonly submitMatchEvaluationAsCoachUseCase: SubmitMatchEvaluationAsCoachUseCase,
    private readonly getTeamInvitationsAsCoachUseCase: GetTeamInvitationsAsCoachUseCase,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
  ) {}

  async createCoachProfile(
    userId: string,
    input: CreateCoachProfileDto,
  ): Promise<CoachProfileDetailDto> {
    return this.createCoachProfileUseCase.execute(userId, input);
  }

  async findCoachProfileByUserId(
    userId: string,
  ): Promise<CoachProfileDetailDto> {
    return this.findCoachProfileByUserIdUseCase.execute(userId);
  }

  async getMyCoachProfile(coachProfileId: string): Promise<CoachMeProfileDto> {
    return this.getMyCoachProfileUseCase.execute(coachProfileId);
  }

  async getMyCoachProfileByUserId(userId: string): Promise<CoachMeProfileDto> {
    return this.getMyCoachProfileUseCase.executeByUserId(userId);
  }

  async getPublicCoachProfile(
    coachProfileId: string,
  ): Promise<CoachPublicProfileDto> {
    return this.getPublicCoachProfileUseCase.execute(coachProfileId);
  }

  async getCoachHome(coachProfileId: string): Promise<CoachHomeDto> {
    return this.getCoachHomeUseCase.execute(coachProfileId);
  }

  async getCoachHomeByUserId(userId: string): Promise<CoachHomeDto> {
    const coach = await this.findCoachProfileByUserId(userId);
    return this.getCoachHome(coach.id);
  }

  async getMatchEvaluationDetail(
    coachProfileId: string,
    evaluationId: string,
  ): Promise<CoachMatchEvaluationDetailDto> {
    return this.getMatchEvaluationDetailAsCoachUseCase.execute(
      coachProfileId,
      evaluationId,
    );
  }

  async getMatchEvaluationDetailByUserId(
    userId: string,
    evaluationId: string,
  ): Promise<CoachMatchEvaluationDetailDto> {
    const coach = await this.findCoachProfileByUserId(userId);
    return this.getMatchEvaluationDetail(coach.id, evaluationId);
  }

  async listMatchEvaluationsByUserId(
    userId: string,
  ): Promise<CoachMatchEvaluationListItemDto[]> {
    const coach = await this.findCoachProfileByUserId(userId);
    return this.getMatchEvaluationsAsCoachUseCase.execute(coach.id);
  }

  async submitMatchEvaluation(
    coachProfileId: string,
    evaluationId: string,
    input: SubmitMatchEvaluationAsCoachDto,
  ): Promise<CoachMatchEvaluationDetailDto> {
    return this.submitMatchEvaluationAsCoachUseCase.execute(
      coachProfileId,
      evaluationId,
      input,
    );
  }

  async submitMatchEvaluationByUserId(
    userId: string,
    evaluationId: string,
    input: SubmitMatchEvaluationAsCoachDto,
  ): Promise<CoachMatchEvaluationDetailDto> {
    const coach = await this.findCoachProfileByUserId(userId);
    return this.submitMatchEvaluation(coach.id, evaluationId, input);
  }

  async getMyTeamByCoachProfileId(
    coachProfileId: string,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.teamService.getMyTeamByCoachProfileId(coachProfileId);
  }

  async getMyTeamByCoachUserId(userId: string): Promise<TeamDetailWithPlayersDto> {
    const coach = await this.findCoachProfileByUserId(userId);
    return this.getMyTeamByCoachProfileId(coach.id);
  }

  async updateTeamBrandingAsCoachByUserId(
    userId: string,
    input: UpdateTeamBrandingAsCoachDto,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.teamService.updateTeamBrandingAsCoachByUserId(userId, input);
  }

  async createTeamAsCoachByUserId(
    userId: string,
    input: CreateTeamAsCoachDto,
  ): Promise<TeamCreatedDto> {
    return this.teamService.createTeamAsCoachByUserId(userId, input);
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

  async createTeamInvitationAsCoachByUserId(
    userId: string,
    input: CreateCoachTeamInvitationDto,
  ): Promise<TeamInvitationDetailDto> {
    const coach = await this.findCoachProfileByUserId(userId);
    return this.createTeamInvitationAsCoach(coach.id, input);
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

  async getTeamInvitationsAsCoachByUserId(
    userId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    const coach = await this.findCoachProfileByUserId(userId);
    return this.getTeamInvitationsAsCoach(coach.id, status);
  }
}
