import { PlayerEvaluation } from '../../player-evaluation/entities/player-evaluation.entity';
import { computeAveragePlayerEvaluationScores } from './compute-average-player-evaluation-scores';

describe('computeAveragePlayerEvaluationScores', () => {
  it('returns null scores and zero count for empty list', () => {
    const actualAverages = computeAveragePlayerEvaluationScores([]);

    expect(actualAverages.evaluationCount).toBe(0);
    expect(actualAverages.technicalScore).toBeNull();
    expect(actualAverages.tacticalScore).toBeNull();
    expect(actualAverages.physicalScore).toBeNull();
    expect(actualAverages.teamplayScore).toBeNull();
    expect(actualAverages.overallScore).toBeNull();
  });

  it('computes averages rounded to one decimal place', () => {
    const evaluations = [
      createEvaluation({
        technicalScore: 7,
        tacticalScore: 8,
        physicalScore: 6,
        teamplayScore: 9,
        overallScore: 7.5,
      }),
      createEvaluation({
        technicalScore: 8,
        tacticalScore: 8,
        physicalScore: 8.4,
        teamplayScore: 7.6,
        overallScore: 8,
      }),
    ];

    const actualAverages = computeAveragePlayerEvaluationScores(evaluations);

    expect(actualAverages.evaluationCount).toBe(2);
    expect(actualAverages.technicalScore).toBe(7.5);
    expect(actualAverages.tacticalScore).toBe(8);
    expect(actualAverages.physicalScore).toBe(7.2);
    expect(actualAverages.teamplayScore).toBe(8.3);
    expect(actualAverages.overallScore).toBe(7.8);
  });

  it('ignores null scores when computing each field average', () => {
    const evaluations = [
      createEvaluation({
        technicalScore: 10,
        tacticalScore: null,
        physicalScore: 6,
        teamplayScore: null,
        overallScore: 8,
      }),
      createEvaluation({
        technicalScore: null,
        tacticalScore: 6,
        physicalScore: null,
        teamplayScore: 8,
        overallScore: null,
      }),
    ];

    const actualAverages = computeAveragePlayerEvaluationScores(evaluations);

    expect(actualAverages.technicalScore).toBe(10);
    expect(actualAverages.tacticalScore).toBe(6);
    expect(actualAverages.physicalScore).toBe(6);
    expect(actualAverages.teamplayScore).toBe(8);
    expect(actualAverages.overallScore).toBe(8);
  });
});

function createEvaluation(
  scores: Pick<
    PlayerEvaluation,
    | 'technicalScore'
    | 'tacticalScore'
    | 'physicalScore'
    | 'teamplayScore'
    | 'overallScore'
  >,
): PlayerEvaluation {
  const evaluation = new PlayerEvaluation();
  evaluation.technicalScore = scores.technicalScore;
  evaluation.tacticalScore = scores.tacticalScore;
  evaluation.physicalScore = scores.physicalScore;
  evaluation.teamplayScore = scores.teamplayScore;
  evaluation.overallScore = scores.overallScore;
  return evaluation;
}
