import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { MatchEvaluation } from '../../match-evaluation/entities/match-evaluation.entity';
import { CreateMatchEvaluationsForFinishedMatchUseCase } from '../../match-evaluation/use-cases/create-match-evaluations-for-finished-match.usecase';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { CreateMatchEventsForFinishedMatchUseCase } from '../../match-event/use-cases/create-match-events-for-finished-match.usecase';
import { CreateMatchPlayerStatsForFinishedMatchUseCase } from '../../match-player-stats/use-cases/create-match-player-stats-for-finished-match.usecase';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { Match } from '../entities/match.entity';
import { MatchStatus } from '../enums/match-status.enum';
import { MatchRepository } from '../repositories/match.repository';
import { FinalizeMatchAsOrganizerUseCase } from './finalize-match-as-organizer.usecase';

const transactionManager = {} as EntityManager;

describe('FinalizeMatchAsOrganizerUseCase', () => {
  let useCase: FinalizeMatchAsOrganizerUseCase;

  const competitionOrganizerRepositoryMock = {
    findByOwnerUserId: jest.fn(),
  };
  const competitionOrganizerRepository =
    competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository;

  const matchRepositoryMock = {
    findById: jest.fn(),
    save: jest.fn(),
  };
  const matchRepository = matchRepositoryMock as unknown as MatchRepository;

  const matchPlayerStatRepositoryMock = {
    findByMatchId: jest.fn(),
  };
  const matchPlayerStatRepository =
    matchPlayerStatRepositoryMock as unknown as MatchPlayerStatRepository;

  const createMatchPlayerStatsForFinishedMatchUseCaseMock = {
    execute: jest.fn(),
  };
  const createMatchPlayerStatsForFinishedMatchUseCase =
    createMatchPlayerStatsForFinishedMatchUseCaseMock as unknown as CreateMatchPlayerStatsForFinishedMatchUseCase;

  const createMatchEvaluationsForFinishedMatchUseCaseMock = {
    execute: jest.fn(),
  };
  const createMatchEvaluationsForFinishedMatchUseCase =
    createMatchEvaluationsForFinishedMatchUseCaseMock as unknown as CreateMatchEvaluationsForFinishedMatchUseCase;

  const createMatchEventsForFinishedMatchUseCaseMock = {
    execute: jest.fn(),
  };
  const createMatchEventsForFinishedMatchUseCase =
    createMatchEventsForFinishedMatchUseCaseMock as unknown as CreateMatchEventsForFinishedMatchUseCase;

  const dataSourceMock = {
    transaction: jest.fn(
      async (work: (manager: EntityManager) => Promise<unknown>) =>
        work(transactionManager),
    ),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new FinalizeMatchAsOrganizerUseCase(
      competitionOrganizerRepository,
      matchRepository,
      matchPlayerStatRepository,
      createMatchPlayerStatsForFinishedMatchUseCase,
      createMatchEvaluationsForFinishedMatchUseCase,
      createMatchEventsForFinishedMatchUseCase,
      dataSourceMock as never,
    );
    createMatchEventsForFinishedMatchUseCaseMock.execute.mockResolvedValue([]);
  });

  it('throws not found when organizer does not exist', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(null);

    await expect(
      useCase.executeByUserId('user-id', 'match-id', createInput()),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws forbidden when organizer does not own match tournament', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-a-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(
      createMatch({ organizerId: 'organizer-b-id' }),
    );

    await expect(
      useCase.executeByUserId('user-id', 'match-id', createInput()),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws conflict when finished match has different scores', async () => {
    const match = createMatch({
      status: MatchStatus.FINISHED,
      teamAScore: 3,
      teamBScore: 1,
    });
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-a-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);

    await expect(
      useCase.executeByUserId('user-id', 'match-id', createInput()),
    ).rejects.toThrow(ConflictException);
    expect(matchRepositoryMock.save).not.toHaveBeenCalled();
    expect(
      createMatchPlayerStatsForFinishedMatchUseCaseMock.execute,
    ).not.toHaveBeenCalled();
  });

  it('throws conflict when finished match has different player stat', async () => {
    const match = createMatch({
      status: MatchStatus.FINISHED,
      teamAScore: 2,
      teamBScore: 1,
    });
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-a-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([
      createPersistedStat('player-a-id', { goals: 0 }),
    ]);

    await expect(
      useCase.executeByUserId('user-id', 'match-id', createInput()),
    ).rejects.toThrow(ConflictException);
    expect(
      createMatchPlayerStatsForFinishedMatchUseCaseMock.execute,
    ).not.toHaveBeenCalled();
  });

  it('replays side effects when finished match has matching payload and no stats yet', async () => {
    const match = createMatch({
      status: MatchStatus.FINISHED,
      teamAScore: 2,
      teamBScore: 1,
    });
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-a-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);
    createMatchPlayerStatsForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [] as MatchPlayerStat[],
    );
    createMatchEvaluationsForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [] as MatchEvaluation[],
    );

    const input = createInput();
    const result = await useCase.executeByUserId('user-id', 'match-id', input);

    expect(matchRepositoryMock.save).not.toHaveBeenCalled();
    expect(
      createMatchPlayerStatsForFinishedMatchUseCaseMock.execute,
    ).toHaveBeenCalledWith('match-id', input.playerStats, {
      manager: transactionManager,
    });
    expect(
      createMatchEvaluationsForFinishedMatchUseCaseMock.execute,
    ).toHaveBeenCalledWith('match-id', { manager: transactionManager });
    expect(result.status).toBe(MatchStatus.FINISHED);
  });

  it('replays side effects when finished match has matching persisted stats', async () => {
    const match = createMatch({
      status: MatchStatus.FINISHED,
      teamAScore: 2,
      teamBScore: 1,
    });
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-a-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([
      createPersistedStat('player-a-id', { goals: 1, isMvp: true }),
      createPersistedStat('player-b-id', {
        goals: 0,
        assists: 1,
        isMvp: false,
      }),
    ]);
    createMatchPlayerStatsForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [] as MatchPlayerStat[],
    );
    createMatchEvaluationsForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [] as MatchEvaluation[],
    );

    const result = await useCase.executeByUserId(
      'user-id',
      'match-id',
      createInput(),
    );

    expect(matchRepositoryMock.save).not.toHaveBeenCalled();
    expect(result.status).toBe(MatchStatus.FINISHED);
  });

  it('finalizes match and creates stats and evaluations', async () => {
    const match = createMatch();
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-a-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchRepositoryMock.save.mockImplementation(async (inputMatch: Match) => inputMatch);
    createMatchPlayerStatsForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [] as MatchPlayerStat[],
    );
    createMatchEvaluationsForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [] as MatchEvaluation[],
    );

    const input = createInput();
    const result = await useCase.executeByUserId('user-id', 'match-id', input);

    expect(matchRepositoryMock.save).toHaveBeenCalledWith(
      expect.objectContaining({
        teamAScore: 2,
        teamBScore: 1,
        status: MatchStatus.FINISHED,
      }),
      { manager: transactionManager },
    );
    expect(
      createMatchPlayerStatsForFinishedMatchUseCaseMock.execute,
    ).toHaveBeenCalledWith('match-id', input.playerStats, {
      manager: transactionManager,
    });
    expect(
      createMatchEvaluationsForFinishedMatchUseCaseMock.execute,
    ).toHaveBeenCalledWith('match-id', { manager: transactionManager });
    expect(result.status).toBe(MatchStatus.FINISHED);
  });

  it('throws bad request when request contains more than one mvp', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-a-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(createMatch());

    await expect(
      useCase.executeByUserId('user-id', 'match-id', {
        teamAScore: 2,
        teamBScore: 1,
        playerStats: [
          {
            playerId: 'player-a-id',
            didPlay: true,
            goals: 1,
            assists: 0,
            yellowCards: 0,
            redCards: 0,
            isMvp: true,
          },
          {
            playerId: 'player-b-id',
            didPlay: true,
            goals: 0,
            assists: 1,
            yellowCards: 0,
            redCards: 0,
            isMvp: true,
          },
        ],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('finalizes match when player stats match events', async () => {
    const match = createMatch();
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-a-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchRepositoryMock.save.mockImplementation(async (inputMatch: Match) => inputMatch);
    createMatchPlayerStatsForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [] as MatchPlayerStat[],
    );
    createMatchEvaluationsForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [] as MatchEvaluation[],
    );

    const result = await useCase.executeByUserId('user-id', 'match-id', {
      ...createInput(),
      events: [
        {
          type: 'GOAL',
          teamId: 'team-a-id',
          playerId: 'player-a-id',
          minute: 12,
          relatedPlayerId: 'player-b-id',
        },
      ],
    });

    expect(result.status).toBe(MatchStatus.FINISHED);
    expect(
      createMatchEventsForFinishedMatchUseCaseMock.execute,
    ).toHaveBeenCalled();
  });

  it('throws bad request when player stats do not match events', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-a-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(createMatch());

    await expect(
      useCase.executeByUserId('user-id', 'match-id', {
        ...createInput(),
        events: [
          {
            type: 'GOAL',
            teamId: 'team-a-id',
            playerId: 'player-a-id',
            minute: 12,
          },
        ],
      }),
    ).rejects.toThrow(BadRequestException);
  });
});

function createOrganizer(id: string): CompetitionOrganizer {
  const organizer = new CompetitionOrganizer();
  organizer.id = id;
  return organizer;
}

function createMatch(overrides: Partial<Match> & { organizerId?: string } = {}): Match {
  const organizerId = overrides.organizerId ?? 'organizer-a-id';
  const tournament = new Tournament();
  tournament.id = 'tournament-id';
  tournament.organizer = { id: organizerId } as CompetitionOrganizer;
  const teamA = new Team();
  teamA.id = 'team-a-id';
  teamA.coach = { id: 'coach-a-id' } as CoachProfile;
  const teamB = new Team();
  teamB.id = 'team-b-id';
  teamB.coach = { id: 'coach-b-id' } as CoachProfile;
  const match = new Match();
  match.id = 'match-id';
  match.tournament = tournament;
  match.teamA = teamA;
  match.teamB = teamB;
  match.status = MatchStatus.CREATED;
  match.teamAScore = null;
  match.teamBScore = null;
  Object.assign(match, overrides);
  return match;
}

function createPersistedStat(
  playerId: string,
  overrides: Partial<{
    goals: number;
    assists: number;
    isMvp: boolean;
  }> = {},
): MatchPlayerStat {
  const stat = new MatchPlayerStat();
  stat.player = { id: playerId } as PlayerProfile;
  stat.didPlay = true;
  stat.goals = overrides.goals ?? 0;
  stat.assists = overrides.assists ?? 0;
  stat.yellowCards = 0;
  stat.redCards = 0;
  stat.isMvp = overrides.isMvp ?? false;
  return stat;
}

function createInput(): {
  teamAScore: number;
  teamBScore: number;
  playerStats: Array<{
    playerId: string;
    didPlay: boolean;
    goals: number;
    assists: number;
    yellowCards: number;
    redCards: number;
    isMvp: boolean;
  }>;
} {
  return {
    teamAScore: 2,
    teamBScore: 1,
    playerStats: [
      {
        playerId: 'player-a-id',
        didPlay: true,
        goals: 1,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        isMvp: true,
      },
      {
        playerId: 'player-b-id',
        didPlay: true,
        goals: 0,
        assists: 1,
        yellowCards: 0,
        redCards: 0,
        isMvp: false,
      },
    ],
  };
}
