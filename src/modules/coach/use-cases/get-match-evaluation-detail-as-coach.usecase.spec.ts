import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchEvaluationRepository } from '../../match-evaluation/repositories/match-evaluation.repository';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerEvaluationRepository } from '../../player-evaluation/repositories/player-evaluation.repository';
import { GetMatchEvaluationDetailAsCoachUseCase } from './get-match-evaluation-detail-as-coach.usecase';

describe('GetMatchEvaluationDetailAsCoachUseCase', () => {
  let useCase: GetMatchEvaluationDetailAsCoachUseCase;

  const matchEvaluationRepository = {
    findById: jest.fn(),
  } as unknown as MatchEvaluationRepository;

  const matchPlayerStatRepository = {
    findByMatchIdAndTeamIdWhereDidPlay: jest.fn(),
  } as unknown as MatchPlayerStatRepository;

  const playerEvaluationRepository = {
    findByMatchIdAndCoachId: jest.fn(),
  } as unknown as PlayerEvaluationRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    (
      playerEvaluationRepository.findByMatchIdAndCoachId as jest.Mock
    ).mockResolvedValue([]);
    useCase = new GetMatchEvaluationDetailAsCoachUseCase(
      matchEvaluationRepository,
      matchPlayerStatRepository,
      playerEvaluationRepository,
    );
  });

  it('throws not found when evaluation does not exist', async () => {
    (matchEvaluationRepository.findById as jest.Mock).mockResolvedValue(null);

    await expect(
      useCase.execute('coach-id', 'evaluation-id'),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws forbidden when evaluation belongs to another coach', async () => {
    (matchEvaluationRepository.findById as jest.Mock).mockResolvedValue(
      createEvaluation({ coachId: 'other-coach-id' }),
    );

    await expect(
      useCase.execute('coach-id', 'evaluation-id'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws bad request when coach is not in match teams', async () => {
    (matchEvaluationRepository.findById as jest.Mock).mockResolvedValue(
      createEvaluation({
        coachId: 'coach-id',
        teamACoachId: 'coach-a-id',
        teamBCoachId: 'coach-b-id',
      }),
    );

    await expect(
      useCase.execute('coach-id', 'evaluation-id'),
    ).rejects.toThrow(BadRequestException);
  });

  it('returns match and players who played for coach team only', async () => {
    (matchEvaluationRepository.findById as jest.Mock).mockResolvedValue(
      createEvaluation({ coachId: 'coach-id', teamACoachId: 'coach-id' }),
    );
    (
      matchPlayerStatRepository.findByMatchIdAndTeamIdWhereDidPlay as jest.Mock
    ).mockResolvedValue([
      createStat({
        playerId: 'player-1',
        name: 'Z Player',
        teamId: 'team-a-id',
        teamName: 'Team A',
        didPlay: true,
        goals: 2,
        isMvp: true,
      }),
      createStat({
        statId: 'stat-player-2',
        playerId: 'player-2',
        name: 'A Player',
        teamId: 'team-a-id',
        teamName: 'Team A',
        didPlay: true,
        goals: 0,
        isMvp: false,
      }),
    ]);

    const result = await useCase.execute('coach-id', 'evaluation-id');

    expect(
      matchPlayerStatRepository.findByMatchIdAndTeamIdWhereDidPlay,
    ).toHaveBeenCalledWith('match-id', 'team-a-id');
    expect(result.id).toBe('evaluation-id');
    expect(result.isSubmitted).toBe(false);
    expect(result.match.id).toBe('match-id');
    expect(result.match.status).toBe(MatchStatus.FINISHED);
    expect(result.match.teamAScore).toBe(2);
    expect(result.match.teamBScore).toBe(1);
    expect(result.players).toHaveLength(2);
    expect(result.players[0].name).toBe('A Player');
    expect(result.players[1].name).toBe('Z Player');
    expect(result.players[0]).toEqual(
      expect.objectContaining({
        playerId: 'player-2',
        teamId: 'team-a-id',
        teamName: 'Team A',
        playerEvaluation: null,
        matchPlayerStat: {
          id: 'stat-player-2',
          didPlay: true,
          goals: 0,
          assists: 0,
          yellowCards: 0,
          redCards: 0,
          isMvp: false,
        },
      }),
    );
    expect(playerEvaluationRepository.findByMatchIdAndCoachId).toHaveBeenCalledWith(
      'match-id',
      'coach-id',
    );
  });

  it('returns saved player evaluation scores when present', async () => {
    (matchEvaluationRepository.findById as jest.Mock).mockResolvedValue(
      createEvaluation({ coachId: 'coach-id', teamACoachId: 'coach-id' }),
    );
    (
      matchPlayerStatRepository.findByMatchIdAndTeamIdWhereDidPlay as jest.Mock
    ).mockResolvedValue([
      createStat({
        playerId: 'player-1',
        name: 'Player One',
        teamId: 'team-a-id',
        teamName: 'Team A',
        didPlay: true,
        goals: 1,
        isMvp: false,
      }),
    ]);
    (
      playerEvaluationRepository.findByMatchIdAndCoachId as jest.Mock
    ).mockResolvedValue([
      {
        id: 'player-eval-1',
        player: { id: 'player-1' },
        tacticalScore: 4,
        physicalScore: 5,
        technicalScore: 3,
        teamplayScore: 4,
        overallScore: 4,
      },
    ]);

    const result = await useCase.execute('coach-id', 'evaluation-id');

    expect(result.players[0].playerEvaluation).toEqual({
      id: 'player-eval-1',
      tacticalScore: 4,
      physicalScore: 5,
      technicalScore: 3,
      teamplayScore: 4,
      overallScore: 4,
    });
  });
});

function createEvaluation(overrides: {
  coachId: string;
  teamACoachId?: string;
  teamBCoachId?: string;
}): {
  id: string;
  isSubmitted: boolean;
  submittedAt: null;
  coach: { id: string };
    match: {
    id: string;
    matchDate: Date;
    teamAScore: number | null;
    teamBScore: number | null;
    status: MatchStatus;
    teamA: { id: string; name: string; coach: { id: string; user: { name: string } } };
    teamB: { id: string; name: string; coach: { id: string; user: { name: string } } };
  };
} {
  return {
    id: 'evaluation-id',
    isSubmitted: false,
    submittedAt: null,
    coach: { id: overrides.coachId },
    match: {
      id: 'match-id',
      matchDate: new Date('2026-05-20T18:00:00.000Z'),
      teamAScore: 2,
      teamBScore: 1,
      status: MatchStatus.FINISHED,
      teamA: {
        id: 'team-a-id',
        name: 'Team A',
        coach: {
          id: overrides.teamACoachId ?? 'coach-a-id',
          user: { name: 'Coach A' },
        },
      },
      teamB: {
        id: 'team-b-id',
        name: 'Team B',
        coach: {
          id: overrides.teamBCoachId ?? 'coach-b-id',
          user: { name: 'Coach B' },
        },
      },
    },
  };
}

function createStat(overrides: {
  statId?: string;
  playerId: string;
  name: string;
  teamId: string;
  teamName: string;
  didPlay: boolean;
  goals: number;
  isMvp: boolean;
}): {
  id: string;
  player: { id: string; position: string; user: { name: string; username: null } };
  team: { id: string; name: string };
  didPlay: boolean;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  isMvp: boolean;
} {
  return {
    id: overrides.statId ?? `stat-${overrides.playerId}`,
    player: {
      id: overrides.playerId,
      position: 'FW',
      user: { name: overrides.name, username: null },
    },
    team: { id: overrides.teamId, name: overrides.teamName },
    didPlay: overrides.didPlay,
    goals: overrides.goals,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    isMvp: overrides.isMvp,
  };
}
