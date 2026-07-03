import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { ListFeedResponseDto } from '../feed/dto/feed-item.dto';
import { CreateTournamentDto } from './dto/create-tournament.dto';
import { ListTournamentFeedQueryDto } from './dto/list-tournament-feed-query.dto';
import { SearchTournamentsQueryDto } from './dto/search-tournaments-query.dto';
import { TournamentDetailDto } from './dto/tournament-detail.dto';
import { TournamentDetailWithParticipatingTeamsDto } from './dto/tournament-detail-with-participating-teams.dto';
import { TournamentHighlightsDto } from './dto/tournament-highlights.dto';
import { TournamentRankingsDto } from './dto/tournament-rankings.dto';
import { TournamentAwardDto } from './dto/tournament-award.dto';
import { TournamentPlayerParticipantDto } from './dto/tournament-player-participant.dto';
import { TournamentStandingDto } from './dto/tournament-standing.dto';
import { TournamentService } from './tournament.service';

@Controller('tournaments')
export class TournamentController {
  constructor(private readonly tournamentService: TournamentService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @CurrentUserId() userId: string,
    @Body() body: CreateTournamentDto,
  ): Promise<TournamentDetailDto> {
    return this.tournamentService.create(userId, body);
  }

  @Get('search')
  @UseGuards(JwtAuthGuard)
  async searchUpcoming(
    @Query() query: SearchTournamentsQueryDto,
  ): Promise<TournamentDetailDto[]> {
    return this.tournamentService.searchUpcoming(query);
  }

  @Get(':id/rankings')
  async getRankings(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TournamentRankingsDto> {
    return this.tournamentService.getRankings(id);
  }

  @Get(':id/standings')
  async getStandings(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TournamentStandingDto[]> {
    return this.tournamentService.getStandings(id);
  }

  @Get(':id/awards')
  async getAwards(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TournamentAwardDto[]> {
    return this.tournamentService.getAwards(id);
  }

  @Get(':id/player-participants')
  async getPlayerParticipants(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TournamentPlayerParticipantDto[]> {
    return this.tournamentService.getPlayerParticipants(id);
  }

  @Get(':id/highlights')
  async getHighlights(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TournamentHighlightsDto> {
    return this.tournamentService.getHighlights(id);
  }

  @Get(':id/feed')
  async listFeed(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: ListTournamentFeedQueryDto,
  ): Promise<ListFeedResponseDto> {
    return this.tournamentService.listFeed(id, query);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TournamentDetailWithParticipatingTeamsDto> {
    return this.tournamentService.findById(id);
  }
}
