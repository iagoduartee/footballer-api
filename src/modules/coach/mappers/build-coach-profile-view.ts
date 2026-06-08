import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { PlayerProfileDetailDto } from '../../player/dto/player-profile-detail.dto';
import { mapPlayerProfileToDetailDto } from '../../player/mappers/map-player-profile-detail.mapper';
import { PlayerHomeMatchResult } from '../../player/enums/player-home-match-result.enum';
import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { CoachProfileMatchHistoryItemDto } from '../dto/coach-profile-match-history-item.dto';
import { CoachProfileStatsDto } from '../dto/coach-profile-stats.dto';
import { CoachProfileDetailDto } from '../dto/coach-profile-detail.dto';
import { CoachProfile } from '../entities/coach-profile.entity';
import { resolveCoachMatchContext } from '../utils/resolve-coach-match-context';
import { mapCoachProfileToDetailDto } from './map-coach-profile-detail.mapper';
import { mapMatchToCoachProfileMatchHistoryItemDto } from './map-match-to-coach-profile-match-history-item.mapper';

export type CoachProfileViewData = {
  coach: CoachProfileDetailDto;
  team: TeamSummaryDto | null;
  roster: PlayerProfileDetailDto[];
  stats: CoachProfileStatsDto;
  matchHistory: CoachProfileMatchHistoryItemDto[];
};

export type BuildCoachProfileViewDeps = {
  teamRepository: TeamRepository;
  teamMembershipRepository: TeamMembershipRepository;
  matchRepository: MatchRepository;
  matchPlayerStatRepository: MatchPlayerStatRepository;
};

export async function buildCoachProfileView(
  coach: CoachProfile,
  deps: BuildCoachProfileViewDeps,
): Promise<CoachProfileViewData> {
  const [teamEntity, finishedMatches, teamAverageRating] = await Promise.all([
    deps.teamRepository.findByCoachId(coach.id),
    deps.matchRepository.findFinishedByCoachId(coach.id),
    deps.matchPlayerStatRepository.findAverageSystemRatingByCoachId(coach.id),
  ]);
  const roster = teamEntity
    ? await deps.teamMembershipRepository.findAllByTeamId(teamEntity.id)
    : [];
  const mvpStats = await Promise.all(
    finishedMatches.map((match) =>
      deps.matchPlayerStatRepository.findByMatchIdWhereIsMvp(match.id),
    ),
  );
  const matchHistory = finishedMatches.map((match, index) =>
    mapMatchToCoachProfileMatchHistoryItemDto(
      match,
      coach.id,
      mvpStats[index],
    ),
  );
  const stats = buildCoachProfileStats(
    finishedMatches,
    coach.id,
    teamAverageRating,
  );
  return {
    coach: mapCoachProfileToDetailDto(coach),
    team: teamEntity ? mapTeamToSummaryDto(teamEntity) : null,
    roster: roster.map((membership) =>
      mapPlayerProfileToDetailDto(membership.player),
    ),
    stats,
    matchHistory,
  };
}

function buildCoachProfileStats(
  matches: Awaited<ReturnType<MatchRepository['findFinishedByCoachId']>>,
  coachProfileId: string,
  teamAverageRating: number | null,
): CoachProfileStatsDto {
  let wins = 0;
  let losses = 0;
  let draws = 0;
  for (const match of matches) {
    const context = resolveCoachMatchContext(match, coachProfileId);
    if (context.result === PlayerHomeMatchResult.WIN) {
      wins += 1;
    } else if (context.result === PlayerHomeMatchResult.LOSS) {
      losses += 1;
    } else {
      draws += 1;
    }
  }
  const matchesCoached = matches.length;
  const dto = new CoachProfileStatsDto();
  dto.matchesCoached = matchesCoached;
  dto.wins = wins;
  dto.losses = losses;
  dto.draws = draws;
  dto.winRate =
    matchesCoached > 0 ? Math.round((wins / matchesCoached) * 100) : 0;
  dto.teamAverageRating = teamAverageRating;
  return dto;
}
