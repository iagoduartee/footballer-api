import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { requirePlayerProfileIdFromHeader } from '../../common/http/require-x-player-profile-id-header';
import { TeamMembershipByTeamDetailDto } from '../team-membership/dto/team-membership-by-team-detail.dto';
import { CreateTeamDto } from './dto/create-team.dto';
import { TeamCreatedDto } from './dto/team-created.dto';
import { TeamDetailDto } from './dto/team-detail.dto';
import { TeamDetailWithPlayersDto } from './dto/team-detail-with-players.dto';
import { TeamService } from './team.service';

@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get('me')
  async getMyTeam(
    @Headers('x-player-profile-id')
    playerProfileIdHeader: string | string[] | undefined,
  ): Promise<TeamDetailWithPlayersDto> {
    const playerProfileId =
      requirePlayerProfileIdFromHeader(playerProfileIdHeader);
    return this.teamService.getMyTeamByPlayerProfileId(playerProfileId);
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

  @Post()
  async createTeam(@Body() body: CreateTeamDto): Promise<TeamCreatedDto> {
    return this.teamService.createTeam(body);
  }

  @Get()
  async getAllTeams(): Promise<TeamDetailDto[]> {
    return this.teamService.getAllTeams();
  }
}
