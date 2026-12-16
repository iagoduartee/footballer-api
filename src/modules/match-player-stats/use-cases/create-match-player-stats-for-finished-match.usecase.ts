import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GenerateFeedEventsForFinishedMatchUseCase } from '../../feed/use-cases/generate-feed-events-for-finished-match.usecase';
import { Match } from '../../match/entities/match.entity';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { FinalizeMatchPersistenceOptions } from '../../match/types/finalize-match-persistence-options';
import { CreatePlayerAchievementsForFinishedMatchUseCase } from '../../player-achievement/use-cases/create-player-achievements-for-finished-match.usecase';
import { CreatePostMatchExperiencesForFinishedMatchUseCase } from '../../post-match/use-cases/create-post-match-experiences-for-finished-match.usecase';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { resolvePlayerPosition } from '../../player/utils/resolve-player-position';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { UpdatePlayerStatsFromFinishedMatchUseCase } from '../../player-stats/use-cases/update-player-stats-from-finished-match.usecase';
import { loadPreMatchAverageRatingsByPlayerIds } from '../../player-stats/utils/load-pre-match-average-ratings-by-player-ids';
import { TeamMembership } from '../../team-membership/entities/team-membership.entity';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { Team } from '../../team/entities/team.entity';
import { MatchPlayerStatValueInput } from '../dto/match-player-stat-value.input';
import { MatchPlayerStat } from '../entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../repositories/match-player-stat.repository';
import { computeSystemRating } from '../utils/compute-system-rating';
import { resolveGoalsConceded } from '../utils/resolve-goals-conceded';

@Injectable()
export class CreateMatchPlayerStatsForFinishedMatchUseCase {
  constructor(
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly matchRepository: MatchRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly playerStatsRepository: PlayerStatsRepository,
    private readonly createPlayerAchievementsForFinishedMatchUseCase: CreatePlayerAchievementsForFinishedMatchUseCase,
    private readonly createPostMatchExperiencesForFinishedMatchUseCase: CreatePostMatchExperiencesForFinishedMatchUseCase,
    private readonly updatePlayerStatsFromFinishedMatchUseCase: UpdatePlayerStatsFromFinishedMatchUseCase,
    private readonly generateFeedEventsForFinishedMatchUseCase: GenerateFeedEventsForFinishedMatchUseCase,
  ) {}

  async execute(
    matchId: string,
    playerStatInputs: MatchPlayerStatValueInput[] = [],
    options?: FinalizeMatchPersistenceOptions,
  ): Promise<MatchPlayerStat[]> {
    const match = await this.matchRepository.findById(matchId, options);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    if (match.status !== MatchStatus.FINISHED) {
      throw new BadRequestException(
        'Match player stats can only be created for finished matches',
      );
    }
    const [teamAMemberships, teamBMemberships, existingStats] = await Promise.all([
      this.teamMembershipRepository.findAllByTeamId(match.teamA.id, options),
      this.teamMembershipRepository.findAllByTeamId(match.teamB.id, options),
      this.matchPlayerStatRepository.findByMatchId(matchId, options),
    ]);
    const allMemberships = [...teamAMemberships, ...teamBMemberships];
    const membershipPlayerIds = new Set(
      allMemberships.map((membership) => membership.player.id),
    );
    const inputsByPlayerId = new Map(
      playerStatInputs.map((input) => [input.playerId, input]),
    );
    for (const input of playerStatInputs) {
      if (!membershipPlayerIds.has(input.playerId)) {
        throw new BadRequestException(
          `Player ${input.playerId} does not belong to this match`,
        );
      }
    }
    const playerIdsWithStats = new Set(existingStats.map((stat) => stat.player.id));
    const statsToCreate = allMemberships
      .filter((membership) => !playerIdsWithStats.has(membership.player.id))
      .map((membership) =>
        this.createStatFromMembership(
          match,
          membership,
          inputsByPlayerId.get(membership.player.id),
        ),
      );
    const existingStatsToSave = existingStats.map((stat) => {
      const input = inputsByPlayerId.get(stat.player.id);
      if (!input) {
        return stat;
      }
      this.applyInputToStat(stat, input);
      return stat;
    });
    const createdStats =
      statsToCreate.length > 0
        ? await this.matchPlayerStatRepository.createMany(statsToCreate, options)
        : [];
    const savedExistingStats =
      existingStatsToSave.length > 0
        ? await this.matchPlayerStatRepository.saveMany(existingStatsToSave, options)
        : [];
    const allStats = [...savedExistingStats, ...createdStats];
    const preMatchAverageByPlayerId = await loadPreMatchAverageRatingsByPlayerIds(
      this.playerStatsRepository,
      allStats.map((stat) => stat.player.id),
      options,
    );
    const sideEffectOptions: FinalizeMatchPersistenceOptions = {
      ...options,
      preMatchAverageByPlayerId,
    };
    await Promise.all([
      this.createPlayerAchievementsForFinishedMatchUseCase.execute(
        matchId,
        sideEffectOptions,
      ),
      this.createPostMatchExperiencesForFinishedMatchUseCase.execute(
        matchId,
        sideEffectOptions,
      ),
    ]);
    if (createdStats.length > 0) {
      await this.updatePlayerStatsFromFinishedMatchUseCase.execute(
        createdStats,
        options,
      );
    }
    await this.generateFeedEventsForFinishedMatchUseCase.execute(
      matchId,
      options,
    );
    return allStats;
  }

  private createStatFromMembership(
    match: Match,
    membership: TeamMembership,
    input?: MatchPlayerStatValueInput,
  ): MatchPlayerStat {
    const stat = new MatchPlayerStat();
    stat.match = { id: match.id } as MatchPlayerStat['match'];
    stat.player = { id: membership.player.id } as PlayerProfile;
    stat.team = { id: membership.team.id } as Team;
    if (input) {
      this.applyInputToStat(stat, input);
    } else {
      stat.didPlay = false;
      stat.goals = 0;
      stat.assists = 0;
      stat.yellowCards = 0;
      stat.redCards = 0;
      stat.isMvp = false;
    }
    this.applyRatingForNewRow(stat, match, membership);
    return stat;
  }

  private applyInputToStat(
    stat: MatchPlayerStat,
    input: MatchPlayerStatValueInput,
  ): void {
    stat.didPlay = input.didPlay;
    stat.goals = input.goals;
    stat.assists = input.assists;
    stat.yellowCards = input.yellowCards;
    stat.redCards = input.redCards;
    stat.isMvp = input.isMvp;
  }

  private applyRatingForNewRow(
    stat: MatchPlayerStat,
    match: Match,
    membership: TeamMembership,
  ): void {
    const position = resolvePlayerPosition(membership.player.position);
    stat.position = position;
    stat.systemRating = computeSystemRating({
      didPlay: stat.didPlay,
      goals: stat.goals,
      assists: stat.assists,
      isMvp: stat.isMvp,
      yellowCards: stat.yellowCards,
      redCards: stat.redCards,
      position,
      goalsConceded: resolveGoalsConceded({
        playerTeamId: membership.team.id,
        teamAId: match.teamA.id,
        teamBId: match.teamB.id,
        teamAScore: match.teamAScore ?? null,
        teamBScore: match.teamBScore ?? null,
      }),
    });
  }
}
