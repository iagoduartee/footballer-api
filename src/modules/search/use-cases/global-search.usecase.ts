import { Injectable } from '@nestjs/common';
import { mapDiscoverPlayerProfileRowToCardDto } from '../../player/mappers/map-discover-player-profile-row-to-card.dto';
import {
  buildDiscoverPlayerFilters,
  hasPlayerDiscoverFilters,
} from '../../player/utils/build-discover-player-filters';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { GlobalSearchQueryDto } from '../dto/global-search-query.dto';
import { GlobalSearchResponseDto } from '../dto/global-search-response.dto';
import { mapToGlobalSearchResponse } from '../mappers/map-to-global-search-response.dto';

const GLOBAL_SEARCH_PLAYERS_LIMIT = 50;
const GLOBAL_SEARCH_OTHER_LIMIT_WITH_Q = 5;
const GLOBAL_SEARCH_BROWSE_LIMIT = 50;

@Injectable()
export class GlobalSearchUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly teamRepository: TeamRepository,
    private readonly tournamentRepository: TournamentRepository,
  ) {}

  async execute(query: GlobalSearchQueryDto): Promise<GlobalSearchResponseDto> {
    const isBrowseAll = !query.q && !hasPlayerDiscoverFilters(query);
    const [playerResult, coaches, teams, tournaments] = await Promise.all([
      this.searchPlayers(query),
      this.searchCoaches(query, isBrowseAll),
      this.searchTeams(query, isBrowseAll),
      this.searchTournaments(query, isBrowseAll),
    ]);
    return mapToGlobalSearchResponse({
      players: playerResult.players,
      playersTotal: playerResult.playersTotal,
      coaches,
      teams,
      tournaments,
    });
  }

  private async searchPlayers(
    query: GlobalSearchQueryDto,
  ): Promise<{
    players: ReturnType<typeof mapDiscoverPlayerProfileRowToCardDto>[];
    playersTotal: number;
  }> {
    const filters = buildDiscoverPlayerFilters(query);
    const [rows, playersTotal] = await Promise.all([
      this.playerProfileRepository.discover(filters, GLOBAL_SEARCH_PLAYERS_LIMIT),
      this.playerProfileRepository.countDiscover(filters),
    ]);
    return {
      players: rows.map((row) => mapDiscoverPlayerProfileRowToCardDto(row)),
      playersTotal,
    };
  }

  private async searchCoaches(
    query: GlobalSearchQueryDto,
    isBrowseAll: boolean,
  ) {
    if (isBrowseAll) {
      return this.coachProfileRepository.listForGlobal(GLOBAL_SEARCH_BROWSE_LIMIT);
    }
    if (!query.q) {
      return [];
    }
    return this.coachProfileRepository.searchByNameForGlobal(
      query.q,
      GLOBAL_SEARCH_OTHER_LIMIT_WITH_Q,
    );
  }

  private async searchTeams(query: GlobalSearchQueryDto, isBrowseAll: boolean) {
    if (isBrowseAll) {
      return this.teamRepository.listForGlobal(GLOBAL_SEARCH_BROWSE_LIMIT);
    }
    if (!query.q) {
      return [];
    }
    return this.teamRepository.searchByNameForGlobal(
      query.q,
      GLOBAL_SEARCH_OTHER_LIMIT_WITH_Q,
    );
  }

  private async searchTournaments(
    query: GlobalSearchQueryDto,
    isBrowseAll: boolean,
  ) {
    if (isBrowseAll) {
      return this.tournamentRepository.listForGlobal(GLOBAL_SEARCH_BROWSE_LIMIT);
    }
    if (!query.q) {
      return [];
    }
    return this.tournamentRepository.searchByNameForGlobal(
      query.q,
      GLOBAL_SEARCH_OTHER_LIMIT_WITH_Q,
    );
  }
}
