import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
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
  @UseGuards(JwtAuthGuard)
  async getMyInvitations(
    @CurrentUserId() userId: string,
    @Query(
      'status',
      new ParseEnumPipe(TeamInvitationStatus, { optional: true }),
    )
    status: TeamInvitationStatus | undefined,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    return this.teamInvitationService.getMyInvitationsByUserId(userId, status);
  }

  @Post(':id/accept')
  @UseGuards(JwtAuthGuard)
  async acceptTeamInvitation(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUserId() userId: string,
  ): Promise<TeamInvitationDetailDto> {
    return this.teamInvitationService.acceptTeamInvitationByUserId(id, userId);
  }

  @Post(':id/decline')
  @UseGuards(JwtAuthGuard)
  async declineTeamInvitation(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUserId() userId: string,
  ): Promise<TeamInvitationDetailDto> {
    return this.teamInvitationService.declineTeamInvitationByUserId(id, userId);
  }

  @Post()
  async createTeamInvitation(
    @Body() body: CreateTeamInvitationDto,
  ): Promise<TeamInvitationDetailDto> {
    return this.teamInvitationService.createTeamInvitation(body);
  }
}
