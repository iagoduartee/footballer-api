import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { PlayerMeProfileDto } from '../dto/player-me-profile.dto';
import { PlayerProfile } from '../entities/player-profile.entity';
import { buildPlayerProfileView } from '../mappers/build-player-profile-view';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import { GetPlayerAchievementTotalsUseCase } from './get-player-achievement-totals.usecase';
import { GetPlayerTournamentAwardsUseCase } from '../../tournament/use-cases/get-player-tournament-awards.usecase';

@Injectable()
export class GetMyPlayerProfileUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly playerStatsRepository: PlayerStatsRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly getPlayerAchievementTotalsUseCase: GetPlayerAchievementTotalsUseCase,
    private readonly getPlayerTournamentAwardsUseCase: GetPlayerTournamentAwardsUseCase,
  ) {}

  async execute(playerProfileId: string): Promise<PlayerMeProfileDto> {
    const player = await this.playerProfileRepository.findById(playerProfileId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }
    return this.mapToMeProfileDto(player);
  }

  async executeByUserId(userId: string): Promise<PlayerMeProfileDto> {
    const player = await this.playerProfileRepository.findByUserId(userId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }
    return this.mapToMeProfileDto(player);
  }

  private async mapToMeProfileDto(player: PlayerProfile): Promise<PlayerMeProfileDto> {
    const [view, achievementTotals, tournamentAwards] = await Promise.all([
      buildPlayerProfileView(player, {
        teamMembershipRepository: this.teamMembershipRepository,
        playerStatsRepository: this.playerStatsRepository,
        matchPlayerStatRepository: this.matchPlayerStatRepository,
      }),
      this.getPlayerAchievementTotalsUseCase.execute(player.id),
      this.getPlayerTournamentAwardsUseCase.execute(player.id),
    ]);
    const dto = new PlayerMeProfileDto();
    dto.player = view.player;
    dto.team = view.team;
    dto.stats = view.stats;
    dto.recentMatches = view.recentMatches;
    dto.achievementTotals = achievementTotals;
    dto.tournamentAwards = tournamentAwards;
    return dto;
  }
}
