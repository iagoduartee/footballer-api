import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { computeAveragePlayerEvaluationScores } from '../../player/utils/compute-average-player-evaluation-scores';
import { PlayerEvaluationRepository } from '../../player-evaluation/repositories/player-evaluation.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { CoachMeProfileDto } from '../dto/coach-me-profile.dto';
import { CoachProfileInternalInsightsDto } from '../dto/coach-profile-internal-insights.dto';
import { CoachProfile } from '../entities/coach-profile.entity';
import { buildCoachProfileView } from '../mappers/build-coach-profile-view';
import { CoachProfileRepository } from '../repositories/coach-profile.repository';

@Injectable()
export class GetMyCoachProfileUseCase {
  constructor(
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly teamRepository: TeamRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly matchRepository: MatchRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly playerEvaluationRepository: PlayerEvaluationRepository,
  ) {}

  async execute(coachProfileId: string): Promise<CoachMeProfileDto> {
    const coach = await this.coachProfileRepository.findById(coachProfileId);
    if (!coach) {
      throw new NotFoundException('Coach profile not found');
    }
    return this.mapToMeProfileDto(coach);
  }

  async executeByUserId(userId: string): Promise<CoachMeProfileDto> {
    const coach = await this.coachProfileRepository.findByUserId(userId);
    if (!coach) {
      throw new NotFoundException('Coach profile not found');
    }
    return this.mapToMeProfileDto(coach);
  }

  private async mapToMeProfileDto(coach: CoachProfile): Promise<CoachMeProfileDto> {
    const view = await buildCoachProfileView(coach, {
      teamRepository: this.teamRepository,
      teamMembershipRepository: this.teamMembershipRepository,
      matchRepository: this.matchRepository,
      matchPlayerStatRepository: this.matchPlayerStatRepository,
    });
    const internalInsights = await this.buildInternalInsights(
      coach.id,
      view.team?.id ?? null,
      view.roster.length,
    );
    const dto = new CoachMeProfileDto();
    dto.coach = view.coach;
    dto.team = view.team;
    dto.roster = view.roster;
    dto.stats = view.stats;
    dto.matchHistory = view.matchHistory;
    dto.internalInsights = internalInsights;
    return dto;
  }

  private async buildInternalInsights(
    coachProfileId: string,
    teamId: string | null,
    rosterPlayerCount: number,
  ): Promise<CoachProfileInternalInsightsDto> {
    const dto = new CoachProfileInternalInsightsDto();
    dto.rosterPlayerCount = rosterPlayerCount;
    if (!teamId) {
      dto.teamEvaluationAverages = null;
      return dto;
    }
    const evaluations =
      await this.playerEvaluationRepository.findByCoachIdAndTeamId(
        coachProfileId,
        teamId,
      );
    dto.teamEvaluationAverages =
      evaluations.length > 0
        ? computeAveragePlayerEvaluationScores(evaluations)
        : null;
    return dto;
  }
}
