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
import { requirePlayerProfileIdFromHeader } from '../../common/http/require-x-player-profile-id-header';
import { CreateTeamInvitationDto } from './dto/create-team-invitation.dto';
import { TeamInvitationDetailDto } from './dto/team-invitation-detail.dto';
import { TeamInvitationWithTeamPlayerDetailDto } from './dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitationStatus } from './enums/team-invitation-status.enum';
import { TeamInvitationService } from './team-invitation.service';

@Controller('team-invitations')
export class TeamInvitationController {
  constructor(
    private readonly teamInvitationService: TeamInvitationService,
  ) {}

  @Get('me')
  async getMyInvitations(
    @Headers('x-player-profile-id')
    playerProfileIdHeader: string | string[] | undefined,
    @Query(
      'status',
      new ParseEnumPipe(TeamInvitationStatus, { optional: true }),
    )
    status: TeamInvitationStatus | undefined,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    const playerProfileId =
      requirePlayerProfileIdFromHeader(playerProfileIdHeader);
    return this.teamInvitationService.getMyInvitations(
      playerProfileId,
      status,
    );
  }

  @Post(':id/accept')
  async acceptTeamInvitation(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-player-profile-id')
    playerProfileIdHeader: string | string[] | undefined,
  ): Promise<TeamInvitationDetailDto> {
    const playerProfileId =
      requirePlayerProfileIdFromHeader(playerProfileIdHeader);
    return this.teamInvitationService.acceptTeamInvitation(id, playerProfileId);
  }

  @Post(':id/decline')
  async declineTeamInvitation(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-player-profile-id')
    playerProfileIdHeader: string | string[] | undefined,
  ): Promise<TeamInvitationDetailDto> {
    const playerProfileId =
      requirePlayerProfileIdFromHeader(playerProfileIdHeader);
    return this.teamInvitationService.declineTeamInvitation(id, playerProfileId);
  }

  @Post()
  async createTeamInvitation(
    @Body() body: CreateTeamInvitationDto,
  ): Promise<TeamInvitationDetailDto> {
    return this.teamInvitationService.createTeamInvitation(body);
  }
}
