import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { TeamMembershipByTeamDetailDto } from '../team-membership/dto/team-membership-by-team-detail.dto';
import { TeamDetailDto } from './dto/team-detail.dto';
import { TeamDetailWithPlayersDto } from './dto/team-detail-with-players.dto';
import { TeamService } from './team.service';

@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyTeam(
    @CurrentUserId() userId: string,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.teamService.getMyTeamByPlayerUserId(userId);
  }

  @Get(':id/members')
  async getTeamMembers(
    @Param('id', ParseUUIDPipe) teamId: string,
  ): Promise<TeamMembershipByTeamDetailDto[]> {
    return this.teamService.getMembersByTeamId(teamId);
  }

  @Get(':id')
  async getTeamWithRoster(
    @Param('id', ParseUUIDPipe) teamId: string,
  ): Promise<TeamDetailWithPlayersDto> {
    return this.teamService.getTeamWithRoster(teamId);
  }

  @Get()
  async getAllTeams(): Promise<TeamDetailDto[]> {
    return this.teamService.getAllTeams();
  }
}
