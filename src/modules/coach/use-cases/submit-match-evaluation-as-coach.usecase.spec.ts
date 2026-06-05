import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { MatchEvaluationRepository } from '../../match-evaluation/repositories/match-evaluation.repository';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerEvaluationRepository } from '../../player-evaluation/repositories/player-evaluation.repository';
import { GetMatchEvaluationDetailAsCoachUseCase } from './get-match-evaluation-detail-as-coach.usecase';
import { SubmitMatchEvaluationAsCoachUseCase } from './submit-match-evaluation-as-coach.usecase';

describe('SubmitMatchEvaluationAsCoachUseCase', () => {
  let useCase: SubmitMatchEvaluationAsCoachUseCase;

  const matchEvaluationRepository = {
    findById: jest.fn(),
    save: jest.fn(),
  } as unknown as MatchEvaluationRepository;

  const matchPlayerStatRepository = {
    findByMatchIdAndTeamIdWhereDidPlay: jest.fn(),
  } as unknown as MatchPlayerStatRepository;

  const playerEvaluationRepository = {
    findByMatchIdCoachIdAndPlayerId: jest.fn(),
    saveMany: jest.fn(),
  } as unknown as PlayerEvaluationRepository;

  const getMatchEvaluationDetailAsCoachUseCase = {
    execute: jest.fn(),
  } as unknown as GetMatchEvaluationDetailAsCoachUseCase;

  const coachId = 'coach-id';
  const evaluationId = 'evaluation-id';
  const matchId = 'match-id';
  const teamAId = 'team-a-id';

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new SubmitMatchEvaluationAsCoachUseCase(
      matchEvaluationRepository,
      matchPlayerStatRepository,
      playerEvaluationRepository,
      getMatchEvaluationDetailAsCoachUseCase,
    );
    (playerEvaluationRepository.findByMatchIdCoachIdAndPlayerId as jest.Mock)
      .mockResolvedValue(null);
    (playerEvaluationRepository.saveMany as jest.Mock).mockImplementation(
      (evaluations) => Promise.resolve(evaluations),
    );
    (matchEvaluationRepository.save as jest.Mock).mockImplementation((e) =>
      Promise.resolve(e),
    );
    (
      getMatchEvaluationDetailAsCoachUseCase.execute as jest.Mock
    ).mockResolvedValue({ id: evaluationId, isSubmitted: true });
  });

  it('throws not found when evaluation does not exist', async () => {
    (matchEvaluationRepository.findById as jest.Mock).mockResolvedValue(null);

    await expect(
      useCase.execute(coachId, evaluationId, { playerEvaluations: [] }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws forbidden when evaluation belongs to another coach', async () => {
    (matchEvaluationRepository.findById as jest.Mock).mockResolvedValue(
      createEvaluation({ coachId: 'other-coach' }),
    );

    await expect(
      useCase.execute(coachId, evaluationId, { playerEvaluations: [] }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws bad request when evaluation was already submitted', async () => {
    (matchEvaluationRepository.findById as jest.Mock).mockResolvedValue(
      createEvaluation({ coachId, isSubmitted: true }),
    );

    await expect(
      useCase.execute(coachId, evaluationId, { playerEvaluations: [] }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws bad request when eligible player is missing from payload', async () => {
    setupSuccessfulPrerequisites(
      matchEvaluationRepository,
      matchPlayerStatRepository,
    );
    (
      matchPlayerStatRepository.findByMatchIdAndTeamIdWhereDidPlay as jest.Mock
    ).mockResolvedValue([
      createStat('player-1', 'Player One'),
      createStat('player-2', 'Player Two'),
    ]);

    await expect(
      useCase.execute(coachId, evaluationId, {
        playerEvaluations: [createPlayerEvaluationInput('player-1')],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws bad request when payload includes ineligible player', async () => {
    setupSuccessfulPrerequisites(
      matchEvaluationRepository,
      matchPlayerStatRepository,
    );
    (
      matchPlayerStatRepository.findByMatchIdAndTeamIdWhereDidPlay as jest.Mock
    ).mockResolvedValue([createStat('player-1', 'Player One')]);

    await expect(
      useCase.execute(coachId, evaluationId, {
        playerEvaluations: [
          createPlayerEvaluationInput('player-1'),
          createPlayerEvaluationInput('player-unknown'),
        ],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('upserts player evaluations, marks match evaluation submitted, and returns detail', async () => {
    setupSuccessfulPrerequisites(
      matchEvaluationRepository,
      matchPlayerStatRepository,
    );
    const existingEvaluation = {
      id: 'existing-player-eval',
      tacticalScore: 1,
      physicalScore: 1,
      technicalScore: 1,
      teamplayScore: 1,
      overallScore: 1,
    };
    (
      playerEvaluationRepository.findByMatchIdCoachIdAndPlayerId as jest.Mock
    ).mockImplementation((_matchId, _coachId, playerId: string) =>
      playerId === 'player-1'
        ? Promise.resolve(existingEvaluation)
        : Promise.resolve(null),
    );

    const evaluation = createEvaluation({ coachId });
    (matchEvaluationRepository.findById as jest.Mock).mockResolvedValue(
      evaluation,
    );

    const input = {
      playerEvaluations: [
        createPlayerEvaluationInput('player-1', 4, 5, 3, 4),
        createPlayerEvaluationInput('player-2', 5, 5, 5, 5),
      ],
    };

    const result = await useCase.execute(coachId, evaluationId, input);

    expect(playerEvaluationRepository.saveMany).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'existing-player-eval',
          tacticalScore: 4,
          physicalScore: 5,
          technicalScore: 3,
          teamplayScore: 4,
          overallScore: 4,
        }),
        expect.objectContaining({
          match: { id: matchId },
          player: { id: 'player-2' },
          coach: { id: coachId },
          team: { id: teamAId },
          overallScore: 5,
        }),
      ]),
    );
    expect(matchEvaluationRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: evaluationId,
        isSubmitted: true,
        submittedAt: expect.any(Date),
      }),
    );
    expect(getMatchEvaluationDetailAsCoachUseCase.execute).toHaveBeenCalledWith(
      coachId,
      evaluationId,
    );
    expect(result).toEqual({ id: evaluationId, isSubmitted: true });
  });
});

function setupSuccessfulPrerequisites(
  matchEvaluationRepository: MatchEvaluationRepository,
  matchPlayerStatRepository: MatchPlayerStatRepository,
): void {
  (
    matchEvaluationRepository.findById as jest.Mock
  ).mockResolvedValue(createEvaluation({ coachId: 'coach-id' }));
  (
    matchPlayerStatRepository.findByMatchIdAndTeamIdWhereDidPlay as jest.Mock
  ).mockResolvedValue([
    createStat('player-1', 'Player One'),
    createStat('player-2', 'Player Two'),
  ]);
}

function createEvaluation(overrides: {
  coachId: string;
  isSubmitted?: boolean;
}): {
  id: string;
  isSubmitted: boolean;
  submittedAt: Date | null;
  coach: { id: string };
  match: {
    id: string;
    teamA: { id: string; coach: { id: string } };
    teamB: { id: string; coach: { id: string } };
  };
} {
  return {
    id: 'evaluation-id',
    isSubmitted: overrides.isSubmitted ?? false,
    submittedAt: null,
    coach: { id: overrides.coachId },
    match: {
      id: 'match-id',
      teamA: { id: 'team-a-id', coach: { id: overrides.coachId } },
      teamB: { id: 'team-b-id', coach: { id: 'coach-b-id' } },
    },
  };
}

function createStat(playerId: string, name: string): {
  player: { id: string };
} {
  return {
    player: { id: playerId },
  };
}

function createPlayerEvaluationInput(
  playerId: string,
  tacticalScore = 4,
  physicalScore = 4,
  technicalScore = 4,
  teamplayScore = 4,
): {
  playerId: string;
  tacticalScore: number;
  physicalScore: number;
  technicalScore: number;
  teamplayScore: number;
} {
  return {
    playerId,
    tacticalScore,
    physicalScore,
    technicalScore,
    teamplayScore,
  };
}
