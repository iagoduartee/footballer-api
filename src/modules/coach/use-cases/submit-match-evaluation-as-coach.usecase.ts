import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CoachProfile } from '../entities/coach-profile.entity';
import { Match } from '../../match/entities/match.entity';
import { MatchEvaluation } from '../../match-evaluation/entities/match-evaluation.entity';
import { MatchEvaluationRepository } from '../../match-evaluation/repositories/match-evaluation.repository';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { PlayerEvaluation } from '../../player-evaluation/entities/player-evaluation.entity';
import { PlayerEvaluationRepository } from '../../player-evaluation/repositories/player-evaluation.repository';
import { Team } from '../../team/entities/team.entity';
import { CoachMatchEvaluationDetailDto } from '../dto/coach-match-evaluation-detail.dto';
import { SubmitMatchEvaluationAsCoachDto } from '../dto/submit-match-evaluation-as-coach.dto';
import { computeOverallScore } from '../utils/compute-overall-score';
import { GetMatchEvaluationDetailAsCoachUseCase } from './get-match-evaluation-detail-as-coach.usecase';

@Injectable()
export class SubmitMatchEvaluationAsCoachUseCase {
  constructor(
    private readonly matchEvaluationRepository: MatchEvaluationRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly playerEvaluationRepository: PlayerEvaluationRepository,
    private readonly getMatchEvaluationDetailAsCoachUseCase: GetMatchEvaluationDetailAsCoachUseCase,
  ) {}

  async execute(
    coachProfileId: string,
    evaluationId: string,
    input: SubmitMatchEvaluationAsCoachDto,
  ): Promise<CoachMatchEvaluationDetailDto> {
    const evaluation = await this.matchEvaluationRepository.findById(evaluationId);
    if (!evaluation) {
      throw new NotFoundException('Match evaluation not found');
    }
    if (evaluation.coach.id !== coachProfileId) {
      throw new ForbiddenException(
        'You can only submit your own match evaluations',
      );
    }
    if (evaluation.isSubmitted) {
      throw new BadRequestException('Match evaluation has already been submitted');
    }

    const coachTeamId = this.resolveCoachTeamId(
      coachProfileId,
      evaluation.match.teamA.id,
      evaluation.match.teamA.coach.id,
      evaluation.match.teamB.id,
      evaluation.match.teamB.coach.id,
    );

    const playerStats =
      await this.matchPlayerStatRepository.findByMatchIdAndTeamIdWhereDidPlay(
        evaluation.match.id,
        coachTeamId,
      );
    const eligiblePlayerIds = new Set(
      playerStats.map((stat) => stat.player.id),
    );

    this.validatePlayerEvaluationsPayload(
      input.playerEvaluations,
      eligiblePlayerIds,
    );

    const evaluationsToSave = await Promise.all(
      input.playerEvaluations.map((playerEvaluation) =>
        this.buildPlayerEvaluation(
          evaluation,
          coachTeamId,
          playerEvaluation.playerId,
          playerEvaluation.tacticalScore,
          playerEvaluation.physicalScore,
          playerEvaluation.technicalScore,
          playerEvaluation.teamplayScore,
        ),
      ),
    );

    await this.playerEvaluationRepository.saveMany(evaluationsToSave);

    evaluation.isSubmitted = true;
    evaluation.submittedAt = new Date();
    await this.matchEvaluationRepository.save(evaluation);

    return this.getMatchEvaluationDetailAsCoachUseCase.execute(
      coachProfileId,
      evaluationId,
    );
  }

  private validatePlayerEvaluationsPayload(
    playerEvaluations: SubmitMatchEvaluationAsCoachDto['playerEvaluations'],
    eligiblePlayerIds: Set<string>,
  ): void {
    const submittedPlayerIds = new Set(
      playerEvaluations.map((entry) => entry.playerId),
    );

    if (submittedPlayerIds.size !== playerEvaluations.length) {
      throw new BadRequestException('Duplicate player evaluations in payload');
    }

    if (submittedPlayerIds.size !== eligiblePlayerIds.size) {
      throw new BadRequestException(
        'Player evaluations must include exactly all eligible players who played',
      );
    }

    for (const playerId of eligiblePlayerIds) {
      if (!submittedPlayerIds.has(playerId)) {
        throw new BadRequestException(
          `Missing evaluation for eligible player ${playerId}`,
        );
      }
    }

    for (const playerId of submittedPlayerIds) {
      if (!eligiblePlayerIds.has(playerId)) {
        throw new BadRequestException(
          `Player ${playerId} is not eligible for evaluation`,
        );
      }
    }
  }

  private async buildPlayerEvaluation(
    matchEvaluation: MatchEvaluation,
    teamId: string,
    playerId: string,
    tacticalScore: number,
    physicalScore: number,
    technicalScore: number,
    teamplayScore: number,
  ): Promise<PlayerEvaluation> {
    const overallScore = computeOverallScore(
      tacticalScore,
      physicalScore,
      technicalScore,
      teamplayScore,
    );

    const existing =
      await this.playerEvaluationRepository.findByMatchIdCoachIdAndPlayerId(
        matchEvaluation.match.id,
        matchEvaluation.coach.id,
        playerId,
      );

    const playerEvaluation = existing ?? new PlayerEvaluation();
    if (!existing) {
      playerEvaluation.match = { id: matchEvaluation.match.id } as Match;
      playerEvaluation.player = { id: playerId } as PlayerProfile;
      playerEvaluation.coach = { id: matchEvaluation.coach.id } as CoachProfile;
      playerEvaluation.team = { id: teamId } as Team;
    }

    playerEvaluation.tacticalScore = tacticalScore;
    playerEvaluation.physicalScore = physicalScore;
    playerEvaluation.technicalScore = technicalScore;
    playerEvaluation.teamplayScore = teamplayScore;
    playerEvaluation.overallScore = overallScore;

    return playerEvaluation;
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
