import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { OrganizerTournamentDetailDto } from './dto/organizer-tournament-detail.dto';
import { FinishTournamentAsOrganizerDto } from '../tournament/dto/finish-tournament-as-organizer.dto';
import { TournamentDetailDto } from '../tournament/dto/tournament-detail.dto';
import { CompetitionOrganizerDashboardDto } from './dto/competition-organizer-dashboard.dto';
import { CompetitionOrganizerDetailDto } from './dto/competition-organizer-detail.dto';
import { CompetitionOrganizerService } from './competition-organizer.service';
import { CreateCompetitionOrganizerDto } from './dto/create-competition-organizer.dto';

@Controller('competition-organizers')
export class CompetitionOrganizerController {
  constructor(
    private readonly competitionOrganizerService: CompetitionOrganizerService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @CurrentUserId() userId: string,
    @Body() body: CreateCompetitionOrganizerDto,
  ): Promise<CompetitionOrganizerDetailDto> {
    return this.competitionOrganizerService.create(userId, body);
  }

  @Get('me/home')
  @UseGuards(JwtAuthGuard)
  async getMyHome(
    @CurrentUserId() userId: string,
  ): Promise<CompetitionOrganizerDashboardDto> {
    return this.competitionOrganizerService.getMyHome(userId);
  }

  @Get('me/tournaments')
  @UseGuards(JwtAuthGuard)
  async getMyTournaments(
    @CurrentUserId() userId: string,
  ): Promise<OrganizerTournamentDetailDto[]> {
    return this.competitionOrganizerService.getMyTournaments(userId);
  }

  @Post('me/tournaments/:tournamentId/start')
  @UseGuards(JwtAuthGuard)
  async startTournament(
    @CurrentUserId() userId: string,
    @Param('tournamentId', ParseUUIDPipe) tournamentId: string,
  ): Promise<TournamentDetailDto> {
    return this.competitionOrganizerService.startTournament(userId, tournamentId);
  }

  @Post('me/tournaments/:tournamentId/finish')
  @UseGuards(JwtAuthGuard)
  async finishTournament(
    @CurrentUserId() userId: string,
    @Param('tournamentId', ParseUUIDPipe) tournamentId: string,
    @Body() body: FinishTournamentAsOrganizerDto,
  ): Promise<TournamentDetailDto> {
    return this.competitionOrganizerService.finishTournament(
      userId,
      tournamentId,
      body,
    );
  }

  @Post('me/tournaments/:tournamentId/cancel')
  @UseGuards(JwtAuthGuard)
  async cancelTournament(
    @CurrentUserId() userId: string,
    @Param('tournamentId', ParseUUIDPipe) tournamentId: string,
  ): Promise<TournamentDetailDto> {
    return this.competitionOrganizerService.cancelTournament(userId, tournamentId);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CompetitionOrganizerDetailDto> {
    return this.competitionOrganizerService.findById(id);
  }
}
