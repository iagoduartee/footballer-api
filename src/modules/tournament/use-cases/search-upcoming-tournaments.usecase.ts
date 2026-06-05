import { Injectable } from '@nestjs/common';
import { SearchTournamentsQueryDto } from '../dto/search-tournaments-query.dto';
import { TournamentDetailDto } from '../dto/tournament-detail.dto';
import { mapTournamentToDetailDto } from '../mappers/map-tournament-to-detail.mapper';
import { TournamentRepository } from '../repositories/tournament.repository';

const SEARCH_RESULTS_LIMIT = 50;

@Injectable()
export class SearchUpcomingTournamentsUseCase {
  constructor(private readonly tournamentRepository: TournamentRepository) {}

  async execute(query: SearchTournamentsQueryDto): Promise<TournamentDetailDto[]> {
    const tournaments = await this.tournamentRepository.searchUpcoming(
      {
        name: query.name,
        city: query.city,
        state: query.state,
      },
      SEARCH_RESULTS_LIMIT,
    );
    return tournaments.map((tournament) => mapTournamentToDetailDto(tournament));
  }
}
