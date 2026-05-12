import { Injectable } from '@nestjs/common';
import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { PlayerProfileSearchResultDto } from '../dto/player-profile-search-result.dto';
import { mapPlayerProfileToDetailDto } from '../mappers/map-player-profile-detail.mapper';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';

const SEARCH_RESULTS_LIMIT = 50;

@Injectable()
export class SearchPlayerProfilesByNameUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
  ) {}

  async execute(query: string): Promise<PlayerProfileSearchResultDto[]> {
    const profiles =
      await this.playerProfileRepository.searchByUserNameContains(
        query,
        SEARCH_RESULTS_LIMIT,
      );

    const results: PlayerProfileSearchResultDto[] = [];

    for (const profile of profiles) {
      const membership =
        await this.teamMembershipRepository.findActiveByPlayerId(profile.id);

      const row = new PlayerProfileSearchResultDto();
      row.player = mapPlayerProfileToDetailDto(profile);
      row.team = membership ? mapTeamToSummaryDto(membership.team) : null;
      results.push(row);
    }

    return results;
  }
}
