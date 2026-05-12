import { Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { TeamMembershipByPlayerDetailDto } from './dto/team-membership-by-player-detail.dto';
import { TeamMembershipByTeamDetailDto } from './dto/team-membership-by-team-detail.dto';
import { TeamMembershipDetailDto } from './dto/team-membership-detail.dto';
import { TeamMembershipService } from './team-membership.service';

@Controller('team-memberships')
export class TeamMembershipController {
  constructor(private readonly teamMembershipService: TeamMembershipService) {}

  @Post('players/:playerId/leave')
  async leaveByPlayerId(
    @Param('playerId', ParseUUIDPipe) playerId: string,
  ): Promise<TeamMembershipDetailDto> {
    return this.teamMembershipService.leaveByPlayerId(playerId);
  }

  @Get('teams/:teamId')
  async getAllByTeamId(
    @Param('teamId', ParseUUIDPipe) teamId: string,
  ): Promise<TeamMembershipByTeamDetailDto[]> {
    return this.teamMembershipService.getAllByTeamId(teamId);
  }

  @Get('players/:playerId')
  async getByPlayerId(
    @Param('playerId', ParseUUIDPipe) playerId: string,
  ): Promise<TeamMembershipByPlayerDetailDto> {
    return this.teamMembershipService.getByPlayerId(playerId);
  }
}
