import { Injectable } from '@nestjs/common';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { PlayerEvaluationRepository } from '../../player-evaluation/repositories/player-evaluation.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { PlayerPublicProfileCoachEvaluationAveragesDto } from '../dto/player-public-profile-coach-evaluation-averages.dto';
import { computeAveragePlayerEvaluationScores } from '../utils/compute-average-player-evaluation-scores';

@Injectable()
export class GetCoachEvaluationAveragesForPlayerUseCase {
  constructor(
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly playerEvaluationRepository: PlayerEvaluationRepository,
  ) {}

  async execute(
    viewerUserId: string | undefined,
    playerProfileId: string,
  ): Promise<PlayerPublicProfileCoachEvaluationAveragesDto | null> {
    if (!viewerUserId) {
      return null;
    }
    const coach = await this.coachProfileRepository.findByUserId(viewerUserId);
    if (!coach) {
      return null;
    }
    const membership =
      await this.teamMembershipRepository.findActiveByPlayerIdAndCoachId(
        playerProfileId,
        coach.id,
      );
    if (!membership) {
      return null;
    }
    const evaluations =
      await this.playerEvaluationRepository.findByCoachIdAndPlayerIdAndTeamId(
        coach.id,
        playerProfileId,
        membership.team.id,
      );
    return computeAveragePlayerEvaluationScores(evaluations);
  }
}
