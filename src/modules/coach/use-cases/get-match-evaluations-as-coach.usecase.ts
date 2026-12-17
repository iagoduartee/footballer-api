import { Injectable } from '@nestjs/common';
import { MatchEvaluationRepository } from '../../match-evaluation/repositories/match-evaluation.repository';
import { CoachMatchEvaluationListItemDto } from '../dto/coach-match-evaluation-list-item.dto';
import { mapMatchEvaluationToCoachListItemDto } from '../mappers/map-match-evaluation-to-coach-list-item.dto';

@Injectable()
export class GetMatchEvaluationsAsCoachUseCase {
  constructor(
    private readonly matchEvaluationRepository: MatchEvaluationRepository,
  ) {}

  async execute(
    coachProfileId: string,
  ): Promise<CoachMatchEvaluationListItemDto[]> {
    const evaluations =
      await this.matchEvaluationRepository.findAllByCoachProfileId(
        coachProfileId,
      );
    return evaluations.map((evaluation) =>
      mapMatchEvaluationToCoachListItemDto(evaluation),
    );
  }
}
