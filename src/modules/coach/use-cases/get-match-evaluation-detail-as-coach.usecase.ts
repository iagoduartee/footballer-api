import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchEvaluationRepository } from '../../match-evaluation/repositories/match-evaluation.repository';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerEvaluationRepository } from '../../player-evaluation/repositories/player-evaluation.repository';
import { CoachMatchEvaluationDetailDto } from '../dto/coach-match-evaluation-detail.dto';
import { mapMatchToCoachHomeDto } from '../mappers/map-match-evaluation-to-coach-home.dto';
import { mapMatchPlayerStatToCoachEvaluationPlayerDto } from '../mappers/map-match-player-stat-to-coach-evaluation-player.dto';

@Injectable()
export class GetMatchEvaluationDetailAsCoachUseCase {
  constructor(
    private readonly matchEvaluationRepository: MatchEvaluationRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly playerEvaluationRepository: PlayerEvaluationRepository,
  ) {}

  async execute(
    coachProfileId: string,
    evaluationId: string,
  ): Promise<CoachMatchEvaluationDetailDto> {
    const evaluation = await this.matchEvaluationRepository.findById(evaluationId);
    if (!evaluation) {
      throw new NotFoundException('Match evaluation not found');
    }
    if (evaluation.coach.id !== coachProfileId) {
      throw new ForbiddenException(
        'You can only access your own match evaluations',
      );
    }
    const coachTeamId = this.resolveCoachTeamId(
      coachProfileId,
      evaluation.match.teamA.id,
      evaluation.match.teamA.coach.id,
      evaluation.match.teamB.id,
      evaluation.match.teamB.coach.id,
    );
    const [playerStats, savedPlayerEvaluations] = await Promise.all([
      this.matchPlayerStatRepository.findByMatchIdAndTeamIdWhereDidPlay(
        evaluation.match.id,
        coachTeamId,
      ),
      this.playerEvaluationRepository.findByMatchIdAndCoachId(
        evaluation.match.id,
        coachProfileId,
      ),
    ]);
    const playerEvaluationByPlayerId = new Map(
      savedPlayerEvaluations.map((playerEvaluation) => [
        playerEvaluation.player.id,
        playerEvaluation,
      ]),
    );
    const dto = new CoachMatchEvaluationDetailDto();
    dto.id = evaluation.id;
    dto.isSubmitted = evaluation.isSubmitted;
    dto.submittedAt = evaluation.submittedAt
      ? evaluation.submittedAt.toISOString()
      : null;
    dto.match = mapMatchToCoachHomeDto(evaluation.match);
    dto.players = playerStats
      .map((stat) =>
        mapMatchPlayerStatToCoachEvaluationPlayerDto(
          stat,
          playerEvaluationByPlayerId.get(stat.player.id) ?? null,
        ),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
    return dto;
  }

  private resolveCoachTeamId(
    coachProfileId: string,
    teamAId: string,
    teamACoachId: string,
    teamBId: string,
    teamBCoachId: string,
  ): string {
    if (teamACoachId === coachProfileId) {
      return teamAId;
    }
    if (teamBCoachId === coachProfileId) {
      return teamBId;
    }
    throw new BadRequestException(
      'Coach is not associated with either team in this match',
    );
  }
}
