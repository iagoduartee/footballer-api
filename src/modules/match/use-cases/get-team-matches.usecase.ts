import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TeamMatchesDto } from '../dto/team-matches.dto';
import { mapMatchToTeamMatchSummaryDto } from '../mappers/map-match-to-team-match-summary.mapper';
import { MatchRepository } from '../repositories/match.repository';

const RECENT_MATCH_LIMIT = 8;
const UPCOMING_MATCH_LIMIT = 8;

@Injectable()
export class GetTeamMatchesUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly matchRepository: MatchRepository,
  ) {}

  async execute(teamId: string): Promise<TeamMatchesDto> {
    const team = await this.teamRepository.findById(teamId);
    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const [recent, upcoming] = await Promise.all([
      this.matchRepository.findRecentByTeamId(teamId, RECENT_MATCH_LIMIT),
      this.matchRepository.findUpcomingByTeamId(teamId, UPCOMING_MATCH_LIMIT),
    ]);

    const dto = new TeamMatchesDto();
    dto.recent = recent.map(mapMatchToTeamMatchSummaryDto);
    dto.upcoming = upcoming.map(mapMatchToTeamMatchSummaryDto);
    return dto;
  }
}
