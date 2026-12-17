import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchEvaluationRepository } from '../../match-evaluation/repositories/match-evaluation.repository';
import { GetMatchEvaluationsAsCoachUseCase } from './get-match-evaluations-as-coach.usecase';

describe('GetMatchEvaluationsAsCoachUseCase', () => {
  let useCase: GetMatchEvaluationsAsCoachUseCase;

  const matchEvaluationRepository = {
    findAllByCoachProfileId: jest.fn(),
  } as unknown as MatchEvaluationRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetMatchEvaluationsAsCoachUseCase(matchEvaluationRepository);
  });

  it('returns every evaluation for the coach, including a previous club', async () => {
    (matchEvaluationRepository.findAllByCoachProfileId as jest.Mock).mockResolvedValue([
      createEvaluation({
        id: 'evaluation-old',
        tournamentName: 'Copa Antiga',
        matchDate: null,
        isSubmitted: true,
        submittedAt: new Date('2026-01-02T12:00:00.000Z'),
      }),
    ]);

    const result = await useCase.execute('coach-id');

    expect(matchEvaluationRepository.findAllByCoachProfileId).toHaveBeenCalledWith(
      'coach-id',
    );
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('evaluation-old');
    expect(result[0].isSubmitted).toBe(true);
    expect(result[0].submittedAt).toBe('2026-01-02T12:00:00.000Z');
    expect(result[0].createdAt).toBe('2026-01-01T12:00:00.000Z');
    expect(result[0].match.tournamentName).toBe('Copa Antiga');
    expect(result[0].match.matchDate).toBeNull();
    expect(result[0].match.teamAScore).toBe(3);
    expect(result[0].match.teamBScore).toBe(1);
    expect(result[0].match.teamA.name).toBe('Team A');
    expect(result[0].match.status).toBe(MatchStatus.FINISHED);
  });

  it('returns an empty list when the coach has no evaluations', async () => {
    (matchEvaluationRepository.findAllByCoachProfileId as jest.Mock).mockResolvedValue(
      [],
    );

    const result = await useCase.execute('coach-id');

    expect(result).toEqual([]);
  });
});

function createEvaluation(input: {
  id: string;
  tournamentName: string;
  matchDate: Date | null;
  isSubmitted: boolean;
  submittedAt: Date | null;
}): {
  id: string;
  isSubmitted: boolean;
  submittedAt: Date | null;
  createdAt: Date;
  match: {
    id: string;
    matchDate: Date | null;
    teamAScore: number;
    teamBScore: number;
    status: MatchStatus;
    tournament: { name: string };
    teamA: {
      id: string;
      name: string;
      primaryColor: null;
      secondaryColor: null;
      accentColor: null;
      coach: { id: string; user: { name: string } };
    };
    teamB: {
      id: string;
      name: string;
      primaryColor: null;
      secondaryColor: null;
      accentColor: null;
      coach: { id: string; user: { name: string } };
    };
  };
} {
  return {
    id: input.id,
    isSubmitted: input.isSubmitted,
    submittedAt: input.submittedAt,
    createdAt: new Date('2026-01-01T12:00:00.000Z'),
    match: {
      id: 'match-id',
      matchDate: input.matchDate,
      teamAScore: 3,
      teamBScore: 1,
      status: MatchStatus.FINISHED,
      tournament: { name: input.tournamentName },
      teamA: {
        id: 'team-a-id',
        name: 'Team A',
        primaryColor: null,
        secondaryColor: null,
        accentColor: null,
        coach: { id: 'coach-id', user: { name: 'Coach A' } },
      },
      teamB: {
        id: 'team-b-id',
        name: 'Team B',
        primaryColor: null,
        secondaryColor: null,
        accentColor: null,
        coach: { id: 'coach-b-id', user: { name: 'Coach B' } },
      },
    },
  };
}
