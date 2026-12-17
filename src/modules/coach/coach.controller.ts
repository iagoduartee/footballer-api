import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { CreateTeamAsCoachDto } from '../team/dto/create-team-as-coach.dto';
import { UpdateTeamBrandingAsCoachDto } from '../team/dto/update-team-branding-as-coach.dto';
import { TeamCreatedDto } from '../team/dto/team-created.dto';
import { TeamDetailWithPlayersDto } from '../team/dto/team-detail-with-players.dto';
import { TeamInvitationDetailDto } from '../team-invitation/dto/team-invitation-detail.dto';
import { TeamInvitationWithTeamPlayerDetailDto } from '../team-invitation/dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitationStatus } from '../team-invitation/enums/team-invitation-status.enum';
import { CreateCoachProfileDto } from './dto/create-coach-profile.dto';
import { CreateCoachTeamInvitationDto } from './dto/create-coach-team-invitation.dto';
import { CoachHomeDto } from './dto/coach-home.dto';
import { CoachMatchEvaluationDetailDto } from './dto/coach-match-evaluation-detail.dto';
import { CoachMatchEvaluationListItemDto } from './dto/coach-match-evaluation-list-item.dto';
import { CoachMeProfileDto } from './dto/coach-me-profile.dto';
import { CoachProfileDetailDto } from './dto/coach-profile-detail.dto';
import { CoachPublicProfileDto } from './dto/coach-public-profile.dto';
import { SubmitMatchEvaluationAsCoachDto } from './dto/submit-match-evaluation-as-coach.dto';
import { CoachService } from './coach.service';

@Controller('coaches')
export class CoachController {
  constructor(private readonly coachService: CoachService) {}

  @Get('me/home')
  @UseGuards(JwtAuthGuard)
  async getCoachHome(
    @CurrentUserId() userId: string,
  ): Promise<CoachHomeDto> {
    return this.coachService.getCoachHomeByUserId(userId);
  }

  @Get('me/profile')
  @UseGuards(JwtAuthGuard)
  async getMyCoachProfile(
    @CurrentUserId() userId: string,
  ): Promise<CoachMeProfileDto> {
    return this.coachService.getMyCoachProfileByUserId(userId);
  }

  @Get('me/match-evaluations')
  @UseGuards(JwtAuthGuard)
  async listMatchEvaluations(
    @CurrentUserId() userId: string,
  ): Promise<CoachMatchEvaluationListItemDto[]> {
    return this.coachService.listMatchEvaluationsByUserId(userId);
  }

  @Get('me/match-evaluations/:evaluationId')
  @UseGuards(JwtAuthGuard)
  async getMatchEvaluationDetail(
    @CurrentUserId() userId: string,
    @Param('evaluationId', ParseUUIDPipe) evaluationId: string,
  ): Promise<CoachMatchEvaluationDetailDto> {
    return this.coachService.getMatchEvaluationDetailByUserId(
      userId,
      evaluationId,
    );
  }

  @Post('me/match-evaluations/:evaluationId/submit')
  @UseGuards(JwtAuthGuard)
  async submitMatchEvaluation(
    @CurrentUserId() userId: string,
    @Param('evaluationId', ParseUUIDPipe) evaluationId: string,
    @Body() body: SubmitMatchEvaluationAsCoachDto,
  ): Promise<CoachMatchEvaluationDetailDto> {
    return this.coachService.submitMatchEvaluationByUserId(
      userId,
      evaluationId,
      body,
    );
  }

  @Post('me/teams/create')
  @UseGuards(JwtAuthGuard)
  async createTeamAsCoach(
    @CurrentUserId() userId: string,
    @Body() body: CreateTeamAsCoachDto,
  ): Promise<TeamCreatedDto> {
    return this.coachService.createTeamAsCoachByUserId(userId, body);
  }

  @Get('me/team')
  @UseGuards(JwtAuthGuard)
  async getMyTeam(
    @CurrentUserId() userId: string,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.coachService.getMyTeamByCoachUserId(userId);
  }

  @Patch('me/team/branding')
  @UseGuards(JwtAuthGuard)
  async updateMyTeamBranding(
    @CurrentUserId() userId: string,
    @Body() body: UpdateTeamBrandingAsCoachDto,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.coachService.updateTeamBrandingAsCoachByUserId(userId, body);
  }

  @Get('me/team-invitations')
  @UseGuards(JwtAuthGuard)
  async getTeamInvitationsAsCoach(
    @CurrentUserId() userId: string,
    @Query(
      'status',
      new ParseEnumPipe(TeamInvitationStatus, { optional: true }),
    )
    status: TeamInvitationStatus | undefined,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    return this.coachService.getTeamInvitationsAsCoachByUserId(userId, status);
  }

  @Post('me/team-invitations')
  @UseGuards(JwtAuthGuard)
  async createTeamInvitationAsCoach(
    @CurrentUserId() userId: string,
    @Body() body: CreateCoachTeamInvitationDto,
  ): Promise<TeamInvitationDetailDto> {
    return this.coachService.createTeamInvitationAsCoachByUserId(userId, body);
  }

  @Post('profiles')
  @UseGuards(JwtAuthGuard)
  async createCoachProfile(
    @CurrentUserId() userId: string,
    @Body() body: CreateCoachProfileDto,
  ): Promise<CoachProfileDetailDto> {
    return this.coachService.createCoachProfile(userId, body);
  }

  @Get('profiles/user/:userId')
  async getCoachProfileByUserId(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<CoachProfileDetailDto> {
    return this.coachService.findCoachProfileByUserId(userId);
  }

  @Get('profiles/:coachId/public')
  async getPublicCoachProfile(
    @Param('coachId', ParseUUIDPipe) coachId: string,
  ): Promise<CoachPublicProfileDto> {
    return this.coachService.getPublicCoachProfile(coachId);
  }
}
