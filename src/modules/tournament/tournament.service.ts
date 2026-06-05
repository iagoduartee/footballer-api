import { Injectable } from '@nestjs/common';
import { CreateTournamentDto } from './dto/create-tournament.dto';
import { SearchTournamentsQueryDto } from './dto/search-tournaments-query.dto';
import { TournamentDetailDto } from './dto/tournament-detail.dto';
import { TournamentDetailWithParticipatingTeamsDto } from './dto/tournament-detail-with-participating-teams.dto';
import { CreateTournamentUseCase } from './use-cases/create-tournament.usecase';
import { FindTournamentByIdUseCase } from './use-cases/find-tournament-by-id.usecase';
import { SearchUpcomingTournamentsUseCase } from './use-cases/search-upcoming-tournaments.usecase';

@Injectable()
export class TournamentService {
  constructor(
    private readonly createTournamentUseCase: CreateTournamentUseCase,
    private readonly findTournamentByIdUseCase: FindTournamentByIdUseCase,
    private readonly searchUpcomingTournamentsUseCase: SearchUpcomingTournamentsUseCase,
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
}
