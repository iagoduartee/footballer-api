import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { requireCoachProfileIdFromHeader } from '../../common/http/require-x-coach-profile-id-header';
import { TeamDetailWithPlayersDto } from '../team/dto/team-detail-with-players.dto';
import { TeamInvitationDetailDto } from '../team-invitation/dto/team-invitation-detail.dto';
import { TeamInvitationWithTeamPlayerDetailDto } from '../team-invitation/dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitationStatus } from '../team-invitation/enums/team-invitation-status.enum';
import { CreateCoachProfileDto } from './dto/create-coach-profile.dto';
import { CreateCoachTeamInvitationDto } from './dto/create-coach-team-invitation.dto';
import { CoachHomeDto } from './dto/coach-home.dto';
import { CoachProfileDetailDto } from './dto/coach-profile-detail.dto';
import { CoachService } from './coach.service';

@Controller('coaches')
export class CoachController {
  constructor(private readonly coachService: CoachService) {}

  @Get('me/home')
  async getCoachHome(
    @Headers('x-coach-profile-id')
    coachProfileIdHeader: string | string[] | undefined,
  ): Promise<CoachHomeDto> {
    const coachProfileId =
      requireCoachProfileIdFromHeader(coachProfileIdHeader);
    return this.coachService.getCoachHome(coachProfileId);
  }

  @Get('me/team')
  async getMyTeam(
    @Headers('x-coach-profile-id')
    coachProfileIdHeader: string | string[] | undefined,
  ): Promise<TeamDetailWithPlayersDto> {
    const coachProfileId =
      requireCoachProfileIdFromHeader(coachProfileIdHeader);
    return this.coachService.getMyTeamByCoachProfileId(coachProfileId);
  }

  @Get('me/team-invitations')
  async getTeamInvitationsAsCoach(
    @Headers('x-coach-profile-id')
    coachProfileIdHeader: string | string[] | undefined,
    @Query(
      'status',
      new ParseEnumPipe(TeamInvitationStatus, { optional: true }),
    )
    status: TeamInvitationStatus | undefined,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    const coachProfileId =
      requireCoachProfileIdFromHeader(coachProfileIdHeader);
    return this.coachService.getTeamInvitationsAsCoach(
      coachProfileId,
      status,
    );
  }

  @Post('me/team-invitations')
  async createTeamInvitationAsCoach(
    @Headers('x-coach-profile-id')
    coachProfileIdHeader: string | string[] | undefined,
    @Body() body: CreateCoachTeamInvitationDto,
  ): Promise<TeamInvitationDetailDto> {
    const coachProfileId =
      requireCoachProfileIdFromHeader(coachProfileIdHeader);
    return this.coachService.createTeamInvitationAsCoach(
      coachProfileId,
      body,
    );
  }

  @Post('profiles')
  async createCoachProfile(
    @Body() body: CreateCoachProfileDto,
  ): Promise<CoachProfileDetailDto> {
    return this.coachService.createCoachProfile(body);
  }

  @Get('profiles/user/:userId')
  async getCoachProfileByUserId(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<CoachProfileDetailDto> {
    return this.coachService.findCoachProfileByUserId(userId);
  }
}
