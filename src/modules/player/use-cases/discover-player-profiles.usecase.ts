import { Injectable } from '@nestjs/common';
import { DiscoverPlayerProfilesQueryDto } from '../dto/discover-player-profiles-query.dto';
import { DiscoverPlayersResponseDto } from '../dto/discover-players-response.dto';
import { mapDiscoverPlayerProfileRowToCardDto } from '../mappers/map-discover-player-profile-row-to-card.dto';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import { buildDiscoverPlayerFilters } from '../utils/build-discover-player-filters';

const DISCOVER_RESULTS_LIMIT = 50;

@Injectable()
export class DiscoverPlayerProfilesUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
  ) {}

  async execute(
    query: DiscoverPlayerProfilesQueryDto,
  ): Promise<DiscoverPlayersResponseDto> {
    const filters = buildDiscoverPlayerFilters(query);
    const [rows, total] = await Promise.all([
      this.playerProfileRepository.discover(filters, DISCOVER_RESULTS_LIMIT),
      this.playerProfileRepository.countDiscover(filters),
    ]);
    const response = new DiscoverPlayersResponseDto();
    response.total = total;
    response.players = rows.map((row) =>
      mapDiscoverPlayerProfileRowToCardDto(row),
    );
    return response;
  }
}
