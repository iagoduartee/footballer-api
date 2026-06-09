import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { PlayerPublicProfileDto } from '../dto/player-public-profile.dto';
import { buildPlayerProfileView } from '../mappers/build-player-profile-view';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import { GetCoachEvaluationAveragesForPlayerUseCase } from './get-coach-evaluation-averages-for-player.usecase';
import { GetPlayerAchievementTotalsUseCase } from './get-player-achievement-totals.usecase';
import { GetPlayerTournamentAwardsUseCase } from '../../tournament/use-cases/get-player-tournament-awards.usecase';

@Injectable()
export class GetPublicPlayerProfileUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly playerStatsRepository: PlayerStatsRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly getCoachEvaluationAveragesForPlayerUseCase: GetCoachEvaluationAveragesForPlayerUseCase,
    private readonly getPlayerAchievementTotalsUseCase: GetPlayerAchievementTotalsUseCase,
    private readonly getPlayerTournamentAwardsUseCase: GetPlayerTournamentAwardsUseCase,
  ) {}

  async execute(
    playerProfileId: string,
    viewerUserId?: string,
  ): Promise<PlayerPublicProfileDto> {
    const player = await this.playerProfileRepository.findById(playerProfileId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }
    const view = await buildPlayerProfileView(player, {
      teamMembershipRepository: this.teamMembershipRepository,
      playerStatsRepository: this.playerStatsRepository,
      matchPlayerStatRepository: this.matchPlayerStatRepository,
    });
    const [coachEvaluationAverages, achievementTotals, tournamentAwards] =
      await Promise.all([
        this.getCoachEvaluationAveragesForPlayerUseCase.execute(
          viewerUserId,
          playerProfileId,
        ),
        this.getPlayerAchievementTotalsUseCase.execute(playerProfileId),
        this.getPlayerTournamentAwardsUseCase.execute(playerProfileId),
      ]);
    const dto = new PlayerPublicProfileDto();
    dto.player = view.player;
    dto.team = view.team;
    dto.stats = view.stats;
    dto.recentMatches = view.recentMatches;
    dto.coachEvaluationAverages = coachEvaluationAverages;
    dto.achievementTotals = achievementTotals;
    dto.tournamentAwards = tournamentAwards;
    return dto;
  }
}
