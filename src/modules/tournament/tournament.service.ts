import { Injectable } from '@nestjs/common';
import { ListFeedResponseDto } from '../feed/dto/feed-item.dto';
import { CreateTournamentDto } from './dto/create-tournament.dto';
import { FinishTournamentAsOrganizerDto } from './dto/finish-tournament-as-organizer.dto';
import { ListTournamentFeedQueryDto } from './dto/list-tournament-feed-query.dto';
import { SearchTournamentsQueryDto } from './dto/search-tournaments-query.dto';
import { TournamentDetailDto } from './dto/tournament-detail.dto';
import { TournamentDetailWithParticipatingTeamsDto } from './dto/tournament-detail-with-participating-teams.dto';
import { TournamentHighlightsDto } from './dto/tournament-highlights.dto';
import { TournamentRankingsDto } from './dto/tournament-rankings.dto';
import { CreateTournamentUseCase } from './use-cases/create-tournament.usecase';
import { FindTournamentByIdUseCase } from './use-cases/find-tournament-by-id.usecase';
import { FinishTournamentAsOrganizerUseCase } from './use-cases/finish-tournament-as-organizer.usecase';
import { CancelTournamentAsOrganizerUseCase } from './use-cases/cancel-tournament-as-organizer.usecase';
import { GetTournamentHighlightsUseCase } from './use-cases/get-tournament-highlights.usecase';
import { GetTournamentRankingsUseCase } from './use-cases/get-tournament-rankings.usecase';
import { ListTournamentFeedItemsUseCase } from './use-cases/list-tournament-feed-items.usecase';
import { SearchUpcomingTournamentsUseCase } from './use-cases/search-upcoming-tournaments.usecase';
import { StartTournamentAsOrganizerUseCase } from './use-cases/start-tournament-as-organizer.usecase';
import { GetTournamentAwardsUseCase } from './use-cases/get-tournament-awards.usecase';
import { GetTournamentPlayerParticipantsUseCase } from './use-cases/get-tournament-player-participants.usecase';
import { GetTournamentStandingsUseCase } from './use-cases/get-tournament-standings.usecase';
import { TournamentAwardDto } from './dto/tournament-award.dto';
import { TournamentPlayerParticipantDto } from './dto/tournament-player-participant.dto';
import { TournamentStandingDto } from './dto/tournament-standing.dto';

@Injectable()
export class TournamentService {
  constructor(
    private readonly createTournamentUseCase: CreateTournamentUseCase,
    private readonly findTournamentByIdUseCase: FindTournamentByIdUseCase,
    private readonly searchUpcomingTournamentsUseCase: SearchUpcomingTournamentsUseCase,
    private readonly getTournamentRankingsUseCase: GetTournamentRankingsUseCase,
    private readonly getTournamentStandingsUseCase: GetTournamentStandingsUseCase,
    private readonly getTournamentHighlightsUseCase: GetTournamentHighlightsUseCase,
    private readonly listTournamentFeedItemsUseCase: ListTournamentFeedItemsUseCase,
    private readonly startTournamentAsOrganizerUseCase: StartTournamentAsOrganizerUseCase,
    private readonly finishTournamentAsOrganizerUseCase: FinishTournamentAsOrganizerUseCase,
    private readonly cancelTournamentAsOrganizerUseCase: CancelTournamentAsOrganizerUseCase,
    private readonly getTournamentAwardsUseCase: GetTournamentAwardsUseCase,
    private readonly getTournamentPlayerParticipantsUseCase: GetTournamentPlayerParticipantsUseCase,
  ) {}

  async create(
    ownerUserId: string,
    input: CreateTournamentDto,
  ): Promise<TournamentDetailDto> {
    return this.createTournamentUseCase.execute(ownerUserId, input);
  }

  async findById(id: string): Promise<TournamentDetailWithParticipatingTeamsDto> {
    return this.findTournamentByIdUseCase.execute(id);
  }

  async searchUpcoming(
    query: SearchTournamentsQueryDto,
  ): Promise<TournamentDetailDto[]> {
    return this.searchUpcomingTournamentsUseCase.execute(query);
  }

  async getRankings(tournamentId: string): Promise<TournamentRankingsDto> {
    return this.getTournamentRankingsUseCase.execute(tournamentId);
  }

  async getStandings(tournamentId: string): Promise<TournamentStandingDto[]> {
    return this.getTournamentStandingsUseCase.execute(tournamentId);
  }

  async getHighlights(tournamentId: string): Promise<TournamentHighlightsDto> {
    return this.getTournamentHighlightsUseCase.execute(tournamentId);
  }

  async listFeed(
    tournamentId: string,
    query: ListTournamentFeedQueryDto,
  ): Promise<ListFeedResponseDto> {
    return this.listTournamentFeedItemsUseCase.execute(tournamentId, query);
  }

  async startAsOrganizer(
    userId: string,
    tournamentId: string,
  ): Promise<TournamentDetailDto> {
    return this.startTournamentAsOrganizerUseCase.executeByUserId(
      userId,
      tournamentId,
    );
  }

  async finishAsOrganizer(
    userId: string,
    tournamentId: string,
    input: FinishTournamentAsOrganizerDto,
  ): Promise<TournamentDetailDto> {
    return this.finishTournamentAsOrganizerUseCase.executeByUserId(
      userId,
      tournamentId,
      input,
    );
  }

  async cancelAsOrganizer(
    userId: string,
    tournamentId: string,
  ): Promise<TournamentDetailDto> {
    return this.cancelTournamentAsOrganizerUseCase.executeByUserId(
      userId,
      tournamentId,
    );
  }

  async getAwards(tournamentId: string): Promise<TournamentAwardDto[]> {
    return this.getTournamentAwardsUseCase.execute(tournamentId);
  }

  async getPlayerParticipants(
    tournamentId: string,
  ): Promise<TournamentPlayerParticipantDto[]> {
    return this.getTournamentPlayerParticipantsUseCase.execute(tournamentId);
  }
}
