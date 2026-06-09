import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { Match } from '../../match/entities/match.entity';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { Team } from '../../team/entities/team.entity';
import { MatchEvaluation } from '../entities/match-evaluation.entity';
import { MatchEvaluationRepository } from '../repositories/match-evaluation.repository';
import { CreateMatchEvaluationsForFinishedMatchUseCase } from './create-match-evaluations-for-finished-match.usecase';

describe('CreateMatchEvaluationsForFinishedMatchUseCase', () => {
  let useCase: CreateMatchEvaluationsForFinishedMatchUseCase;

  const matchEvaluationRepositoryMock = {
    findByMatchId: jest.fn(),
    createMany: jest.fn(),
  };
  const matchEvaluationRepository =
    matchEvaluationRepositoryMock as unknown as MatchEvaluationRepository;

  const matchRepositoryMock = {
    findById: jest.fn(),
  };
  const matchRepository =
    matchRepositoryMock as unknown as MatchRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreateMatchEvaluationsForFinishedMatchUseCase(
      matchEvaluationRepository,
      matchRepository,
    );
  });

  it('throws not found when match does not exist', async () => {
    matchRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('match-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws bad request when match is not finished', async () => {
    matchRepositoryMock.findById.mockResolvedValue(
      createMatch({ status: MatchStatus.CREATED }),
    );

    await expect(useCase.execute('match-id')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('creates two evaluations for a finished match', async () => {
    const match = createMatch({ status: MatchStatus.FINISHED });
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchEvaluationRepositoryMock.findByMatchId.mockResolvedValue([]);
    matchEvaluationRepositoryMock.createMany.mockImplementation(
      async (evaluations: MatchEvaluation[]) => evaluations,
    );

    const result = await useCase.execute('match-id');

    expect(result).toHaveLength(2);
    expect(matchEvaluationRepositoryMock.createMany).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          match,
          coach: match.teamA.coach,
          isSubmitted: false,
          submittedAt: null,
        }),
        expect.objectContaining({
          match,
          coach: match.teamB.coach,
          isSubmitted: false,
          submittedAt: null,
        }),
      ]),
      undefined,
    );
  });

  it('returns existing evaluations without creating when both already exist', async () => {
    const match = createMatch({ status: MatchStatus.FINISHED });
    const existing = [
      createEvaluation({ coach: match.teamA.coach }),
      createEvaluation({ coach: match.teamB.coach }),
    ];
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchEvaluationRepositoryMock.findByMatchId.mockResolvedValue(existing);

    const result = await useCase.execute('match-id');

    expect(result).toBe(existing);
    expect(matchEvaluationRepositoryMock.createMany).not.toHaveBeenCalled();
  });

  it('creates only missing evaluations when one already exists', async () => {
    const match = createMatch({ status: MatchStatus.FINISHED });
    const existing = [createEvaluation({ coach: match.teamA.coach })];
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchEvaluationRepositoryMock.findByMatchId.mockResolvedValue(existing);
    matchEvaluationRepositoryMock.createMany.mockImplementation(
      async (evaluations: MatchEvaluation[]) => evaluations,
    );

    const result = await useCase.execute('match-id');

    expect(result).toHaveLength(2);
    expect(matchEvaluationRepositoryMock.createMany).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          coach: match.teamB.coach,
        }),
      ],
      undefined,
    );
  });
});

function createCoach(id: string): CoachProfile {
  const coach = new CoachProfile();
  Object.assign(coach, { id });
  return coach;
}

function createTeam(coachId: string): Team {
  const team = new Team();
  team.coach = createCoach(coachId);
  return team;
}

function createMatch(overrides: Partial<Match> = {}): Match {
  const match = new Match();
  match.id = 'match-id';
  match.status = MatchStatus.FINISHED;
  match.teamA = createTeam('coach-a-id');
  match.teamB = createTeam('coach-b-id');
  Object.assign(match, overrides);
  return match;
}

function createEvaluation(
  overrides: Partial<MatchEvaluation> = {},
): MatchEvaluation {
  const evaluation = new MatchEvaluation();
  evaluation.id = 'evaluation-id';
  evaluation.isSubmitted = false;
  evaluation.submittedAt = null;
  Object.assign(evaluation, overrides);
  return evaluation;
}
