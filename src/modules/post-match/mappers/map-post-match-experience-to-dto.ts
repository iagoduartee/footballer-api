import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerAchievement } from '../../player-achievement/entities/player-achievement.entity';
import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';
import { resolvePlayerMatchContext } from '../../player/utils/player-home-match-stats';
import { computeWinningStreak } from '../../feed/utils/compute-winning-streak';
import { mapPlayerAchievementsToPageDetailDtos } from '../../match/mappers/map-player-achievement-to-page-detail.dto';
import { resolveMatchPlayerStatRating } from '../../match/mappers/map-match-player-stat-rating';
import {
  PostMatchExperienceAchievementDto,
  PostMatchExperienceDto,
  PostMatchExperienceProgressionDto,
} from '../dto/post-match-experience.dto';
import { PostMatchExperience } from '../entities/post-match-experience.entity';
import {
  buildPostMatchPerformanceTitle,
  computeHighRatingStreak,
  computeIsNewHighestRating,
  resolveNumericRating,
} from '../utils/post-match-progression.utils';

type MapPostMatchExperienceInput = {
  readonly experience: PostMatchExperience;
  readonly stat: MatchPlayerStat;
  readonly achievements: PlayerAchievement[];
  readonly currentAverageRating: number | null;
  readonly recentRatingsNewestFirst: readonly (number | null)[];
  readonly historicalRatingsExcludingCurrent: readonly number[];
  readonly recentStatsForWinningStreak: MatchPlayerStat[];
};

export function mapPostMatchExperienceToDto(
  input: MapPostMatchExperienceInput,
): PostMatchExperienceDto {
  const { experience, stat, achievements } = input;
  const context = resolvePlayerMatchContext(stat);
  const achievementDtos = mapPlayerAchievementsToPageDetailDtos(achievements);
  const achievementTypes = achievementDtos.map(
    (item) => item.achievementType as PlayerAchievementType,
  );
  const rating = resolveMatchPlayerStatRating(stat) ?? null;
  const dto = new PostMatchExperienceDto();
  dto.id = experience.id;
  dto.matchId = experience.match.id;
  dto.performanceTitle = buildPostMatchPerformanceTitle({
    isMvp: stat.isMvp,
    rating,
    achievementTypes,
  });
  dto.playerName = stat.player.user.name;
  dto.playerTeamName = stat.team.name;
  dto.opponentTeamName = context.opponent.name;
  dto.scoreFor = context.playerTeamScore;
  dto.scoreAgainst = context.opponentScore;
  dto.result = context.result;
  dto.tournamentName = experience.match.tournament.name;
  dto.matchDate = experience.match.matchDate?.toISOString() ?? null;
  dto.rating = rating;
  dto.isMvp = stat.isMvp;
  dto.goals = stat.goals;
  dto.assists = stat.assists;
  dto.yellowCards = stat.yellowCards;
  dto.hasCleanSheet = achievementTypes.includes(
    PlayerAchievementType.CLEAN_SHEET,
  );
  dto.achievements = achievementDtos.map((item) => {
    const achievementDto = new PostMatchExperienceAchievementDto();
    achievementDto.achievementType =
      item.achievementType as PlayerAchievementType;
    achievementDto.value = item.value;
    return achievementDto;
  });
  dto.progression = mapProgressionDto({
    experience,
    rating,
    currentAverageRating: input.currentAverageRating,
    recentRatingsNewestFirst: input.recentRatingsNewestFirst,
    historicalRatingsExcludingCurrent: input.historicalRatingsExcludingCurrent,
    recentStatsForWinningStreak: input.recentStatsForWinningStreak,
  });
  return dto;
}

type MapProgressionInput = {
  readonly experience: PostMatchExperience;
  readonly rating: number | null;
  readonly currentAverageRating: number | null;
  readonly recentRatingsNewestFirst: readonly (number | null)[];
  readonly historicalRatingsExcludingCurrent: readonly number[];
  readonly recentStatsForWinningStreak: MatchPlayerStat[];
};

function mapProgressionDto(input: MapProgressionInput): PostMatchExperienceProgressionDto {
  const previousAverageRating = input.experience.previousAverageRating;
  const dto = new PostMatchExperienceProgressionDto();
  dto.previousAverageRating = previousAverageRating;
  dto.currentAverageRating = input.currentAverageRating;
  dto.averageRatingIncreased =
    previousAverageRating != null &&
    input.currentAverageRating != null &&
    input.currentAverageRating > previousAverageRating;
  dto.isNewHighestRating = computeIsNewHighestRating(
    input.rating,
    input.historicalRatingsExcludingCurrent,
  );
  const highRatingStreak = computeHighRatingStreak(input.recentRatingsNewestFirst);
  dto.highRatingStreakCount = highRatingStreak > 0 ? highRatingStreak : null;
  const winningStreak = computeWinningStreak(input.recentStatsForWinningStreak);
  dto.winningStreakCount = winningStreak > 0 ? winningStreak : null;
  return dto;
}

export function extractHistoricalRatingsExcludingMatch(
  stats: MatchPlayerStat[],
  matchId: string,
): number[] {
  return stats
    .filter((stat) => stat.match.id !== matchId)
    .map((stat) => resolveNumericRating(stat.systemRating))
    .filter((rating): rating is number => rating != null);
}

export function extractRecentRatingsNewestFirst(
  stats: MatchPlayerStat[],
): (number | null)[] {
  return stats.map((stat) => resolveNumericRating(stat.systemRating));
}
