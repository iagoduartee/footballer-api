import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Match } from '../../match/entities/match.entity';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { TeamMembership } from '../../team-membership/entities/team-membership.entity';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { Team } from '../../team/entities/team.entity';
import { MatchPlayerStat } from '../entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../repositories/match-player-stat.repository';
import { GenerateFeedEventsForFinishedMatchUseCase } from '../../feed/use-cases/generate-feed-events-for-finished-match.usecase';
import { CreatePlayerAchievementsForFinishedMatchUseCase } from '../../player-achievement/use-cases/create-player-achievements-for-finished-match.usecase';
import { CreatePostMatchExperiencesForFinishedMatchUseCase } from '../../post-match/use-cases/create-post-match-experiences-for-finished-match.usecase';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { UpdatePlayerStatsFromFinishedMatchUseCase } from '../../player-stats/use-cases/update-player-stats-from-finished-match.usecase';
import { CreateMatchPlayerStatsForFinishedMatchUseCase } from './create-match-player-stats-for-finished-match.usecase';

describe('CreateMatchPlayerStatsForFinishedMatchUseCase', () => {
  let useCase: CreateMatchPlayerStatsForFinishedMatchUseCase;

  const matchPlayerStatRepositoryMock = {
    findByMatchId: jest.fn(),
    createMany: jest.fn(),
    saveMany: jest.fn(),
  };
  const matchPlayerStatRepository =
    matchPlayerStatRepositoryMock as unknown as MatchPlayerStatRepository;

  const matchRepositoryMock = {
    findById: jest.fn(),
  };
  const matchRepository = matchRepositoryMock as unknown as MatchRepository;

  const teamMembershipRepositoryMock = {
    findAllByTeamId: jest.fn(),
  };
  const teamMembershipRepository =
    teamMembershipRepositoryMock as unknown as TeamMembershipRepository;

  const playerStatsRepositoryMock = {
    findByPlayerIds: jest.fn(),
  };
  const playerStatsRepository =
    playerStatsRepositoryMock as unknown as PlayerStatsRepository;

  const createPlayerAchievementsForFinishedMatchUseCaseMock = {
    execute: jest.fn(),
  };
  const createPlayerAchievementsForFinishedMatchUseCase =
    createPlayerAchievementsForFinishedMatchUseCaseMock as unknown as CreatePlayerAchievementsForFinishedMatchUseCase;

  const createPostMatchExperiencesForFinishedMatchUseCaseMock = {
    execute: jest.fn(),
  };
  const createPostMatchExperiencesForFinishedMatchUseCase =
    createPostMatchExperiencesForFinishedMatchUseCaseMock as unknown as CreatePostMatchExperiencesForFinishedMatchUseCase;

  const updatePlayerStatsFromFinishedMatchUseCaseMock = {
    execute: jest.fn(),
  };
  const updatePlayerStatsFromFinishedMatchUseCase =
    updatePlayerStatsFromFinishedMatchUseCaseMock as unknown as UpdatePlayerStatsFromFinishedMatchUseCase;

  const generateFeedEventsForFinishedMatchUseCaseMock = {
    execute: jest.fn(),
  };
  const generateFeedEventsForFinishedMatchUseCase =
    generateFeedEventsForFinishedMatchUseCaseMock as unknown as GenerateFeedEventsForFinishedMatchUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    createPlayerAchievementsForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [],
    );
    createPostMatchExperiencesForFinishedMatchUseCaseMock.execute.mockResolvedValue(
      [],
    );
    generateFeedEventsForFinishedMatchUseCaseMock.execute.mockResolvedValue([]);
    playerStatsRepositoryMock.findByPlayerIds.mockResolvedValue([]);
    useCase = new CreateMatchPlayerStatsForFinishedMatchUseCase(
      matchPlayerStatRepository,
      matchRepository,
      teamMembershipRepository,
      playerStatsRepository,
      createPlayerAchievementsForFinishedMatchUseCase,
      createPostMatchExperiencesForFinishedMatchUseCase,
      updatePlayerStatsFromFinishedMatchUseCase,
      generateFeedEventsForFinishedMatchUseCase,
    );
  });

  it('throws not found when match does not exist', async () => {
    matchRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('match-id')).rejects.toThrow(NotFoundException);
  });

  it('throws bad request when match is not finished', async () => {
    matchRepositoryMock.findById.mockResolvedValue(
      createMatch({ status: MatchStatus.CREATED }),
    );

    await expect(useCase.execute('match-id')).rejects.toThrow(BadRequestException);
  });

  it('creates default stats for active players from both teams', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch());
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([createMembership('team-a-id', 'player-a-1')])
      .mockResolvedValueOnce([createMembership('team-b-id', 'player-b-1')]);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);
    matchPlayerStatRepositoryMock.createMany.mockImplementation(
      async (stats: MatchPlayerStat[]) => stats,
    );

    const result = await useCase.execute('match-id');

    expect(result).toHaveLength(2);
    expect(matchPlayerStatRepositoryMock.createMany).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          didPlay: false,
          goals: 0,
          assists: 0,
          yellowCards: 0,
          redCards: 0,
          isMvp: false,
          systemRating: null,
        }),
      ]),
      undefined,
    );
    expect(
      createPlayerAchievementsForFinishedMatchUseCaseMock.execute,
    ).toHaveBeenCalledWith(
      'match-id',
      expect.objectContaining({
        preMatchAverageByPlayerId: expect.any(Map),
      }),
    );
    expect(updatePlayerStatsFromFinishedMatchUseCaseMock.execute).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ didPlay: false }),
      ]),
      undefined,
    );
  });

  it('updates player stats after achievements and post-match side effects', async () => {
    const callOrder: string[] = [];
    matchRepositoryMock.findById.mockResolvedValue(createMatch());
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([createMembership('team-a-id', 'player-a-1')])
      .mockResolvedValueOnce([]);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);
    matchPlayerStatRepositoryMock.createMany.mockImplementation(
      async (stats: MatchPlayerStat[]) => stats,
    );
    createPlayerAchievementsForFinishedMatchUseCaseMock.execute.mockImplementation(
      async () => {
        callOrder.push('achievements');
        return [];
      },
    );
    createPostMatchExperiencesForFinishedMatchUseCaseMock.execute.mockImplementation(
      async () => {
        callOrder.push('postMatch');
        return [];
      },
    );
    updatePlayerStatsFromFinishedMatchUseCaseMock.execute.mockImplementation(
      async () => {
        callOrder.push('playerStats');
      },
    );

    await useCase.execute('match-id');

    expect(callOrder.indexOf('playerStats')).toBeGreaterThan(
      callOrder.indexOf('achievements'),
    );
    expect(callOrder.indexOf('playerStats')).toBeGreaterThan(
      callOrder.indexOf('postMatch'),
    );
  });

  it('does not recreate stats for players that already have stats', async () => {
    const existingStat = createStat('team-a-id', 'player-a-1');
    matchRepositoryMock.findById.mockResolvedValue(createMatch());
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([createMembership('team-a-id', 'player-a-1')])
      .mockResolvedValueOnce([createMembership('team-b-id', 'player-b-1')]);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([existingStat]);
    matchPlayerStatRepositoryMock.createMany.mockImplementation(
      async (stats: MatchPlayerStat[]) => stats,
    );
    matchPlayerStatRepositoryMock.saveMany.mockImplementation(
      async (stats: MatchPlayerStat[]) => stats,
    );

    const result = await useCase.execute('match-id');

    expect(result).toHaveLength(2);
    expect(matchPlayerStatRepositoryMock.createMany).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          player: expect.objectContaining({ id: 'player-b-1' }),
        }),
      ],
      undefined,
    );
    expect(updatePlayerStatsFromFinishedMatchUseCaseMock.execute).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          player: expect.objectContaining({ id: 'player-b-1' }),
        }),
      ],
      undefined,
    );
  });

  it('applies organizer input values when creating stats', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch());
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([createMembership('team-a-id', 'player-a-1')])
      .mockResolvedValueOnce([createMembership('team-b-id', 'player-b-1')]);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);
    matchPlayerStatRepositoryMock.createMany.mockImplementation(
      async (stats: MatchPlayerStat[]) => stats,
    );
    matchPlayerStatRepositoryMock.saveMany.mockImplementation(
      async (stats: MatchPlayerStat[]) => stats,
    );

    await useCase.execute('match-id', [
      {
        playerId: 'player-a-1',
        didPlay: true,
        goals: 2,
        assists: 1,
        yellowCards: 0,
        redCards: 0,
        isMvp: true,
      },
    ]);

    expect(matchPlayerStatRepositoryMock.createMany).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          player: expect.objectContaining({ id: 'player-a-1' }),
          goals: 2,
          assists: 1,
          isMvp: true,
          didPlay: true,
          position: null,
          systemRating: 9.8,
        }),
        expect.objectContaining({
          player: expect.objectContaining({ id: 'player-b-1' }),
          goals: 0,
          didPlay: false,
          systemRating: null,
        }),
      ]),
      undefined,
    );
    expect(updatePlayerStatsFromFinishedMatchUseCaseMock.execute).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          player: expect.objectContaining({ id: 'player-a-1' }),
          goals: 2,
        }),
        expect.objectContaining({
          player: expect.objectContaining({ id: 'player-b-1' }),
        }),
      ]),
      undefined,
    );
  });

  it('stores the position used for a new row and rates a pivot without a clean sheet bonus', async () => {
    matchRepositoryMock.findById.mockResolvedValue(
      createMatch({ teamAScore: 3, teamBScore: 0 }),
    );
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([
        createMembership('team-a-id', 'player-a-1', 'ALA_DIREITA'),
      ])
      .mockResolvedValueOnce([
        createMembership('team-b-id', 'player-b-1', 'Pivô'),
      ]);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);
    matchPlayerStatRepositoryMock.createMany.mockImplementation(
      async (stats: MatchPlayerStat[]) => stats,
    );

    await useCase.execute('match-id', [
      {
        playerId: 'player-a-1',
        didPlay: true,
        goals: 1,
        assists: 1,
        yellowCards: 0,
        redCards: 0,
        isMvp: true,
      },
      {
        playerId: 'player-b-1',
        didPlay: true,
        goals: 3,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        isMvp: true,
      },
    ]);

    expect(matchPlayerStatRepositoryMock.createMany).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          player: expect.objectContaining({ id: 'player-a-1' }),
          position: 'ALA_DIREITA',
          systemRating: 9.2,
        }),
        expect.objectContaining({
          player: expect.objectContaining({ id: 'player-b-1' }),
          position: 'PIVO',
          systemRating: 9.4,
        }),
      ]),
      undefined,
    );
  });

  it('stores a null position snapshot when the profile position is unrecognized', async () => {
    matchRepositoryMock.findById.mockResolvedValue(
      createMatch({ teamAScore: 1, teamBScore: 0 }),
    );
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([
        createMembership('team-a-id', 'player-a-1', 'Meia'),
      ])
      .mockResolvedValueOnce([]);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);
    matchPlayerStatRepositoryMock.createMany.mockImplementation(
      async (stats: MatchPlayerStat[]) => stats,
    );

    await useCase.execute('match-id', [
      {
        playerId: 'player-a-1',
        didPlay: true,
        goals: 1,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        isMvp: false,
      },
    ]);

    expect(matchPlayerStatRepositoryMock.createMany).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          position: null,
          systemRating: 7.4,
        }),
      ],
      undefined,
    );
  });

  it('does not recalculate rating or position when the sheet is sent again', async () => {
    const existingStat = createStat('team-a-id', 'player-a-1');
    existingStat.didPlay = true;
    existingStat.goals = 2;
    existingStat.isMvp = true;
    existingStat.systemRating = 8.4;
    existingStat.position = null;
    matchRepositoryMock.findById.mockResolvedValue(
      createMatch({ teamAScore: 4, teamBScore: 2 }),
    );
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([
        createMembership('team-a-id', 'player-a-1', 'ALA_DIREITA'),
      ])
      .mockResolvedValueOnce([]);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([existingStat]);
    matchPlayerStatRepositoryMock.saveMany.mockImplementation(
      async (stats: MatchPlayerStat[]) => stats,
    );

    await useCase.execute('match-id', [
      {
        playerId: 'player-a-1',
        didPlay: true,
        goals: 2,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        isMvp: true,
      },
    ]);

    expect(matchPlayerStatRepositoryMock.createMany).not.toHaveBeenCalled();
    expect(matchPlayerStatRepositoryMock.saveMany).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          goals: 2,
          systemRating: 8.4,
          position: null,
        }),
      ],
      undefined,
    );
    expect(updatePlayerStatsFromFinishedMatchUseCaseMock.execute).not.toHaveBeenCalled();
  });

  it('throws bad request when input player does not belong to match', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch());
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([createMembership('team-a-id', 'player-a-1')])
      .mockResolvedValueOnce([]);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);

    await expect(
      useCase.execute('match-id', [
        {
          playerId: 'unknown-player-id',
          didPlay: true,
          goals: 1,
          assists: 0,
          yellowCards: 0,
          redCards: 0,
          isMvp: false,
        },
      ]),
    ).rejects.toThrow(BadRequestException);
  });
});

function createMatch(overrides: Partial<Match> = {}): Match {
  const match = new Match();
  Object.assign(match, {
    id: 'match-id',
    status: MatchStatus.FINISHED,
    teamA: { id: 'team-a-id' } as Team,
    teamB: { id: 'team-b-id' } as Team,
  });
  Object.assign(match, overrides);
  return match;
}

function createMembership(
  teamId: string,
  playerId: string,
  position: string | null = null,
): TeamMembership {
  const membership = new TeamMembership();
  membership.team = { id: teamId } as Team;
  membership.player = { id: playerId, position } as PlayerProfile;
  membership.leftAt = null;
  return membership;
}

function createStat(teamId: string, playerId: string): MatchPlayerStat {
  const stat = new MatchPlayerStat();
  stat.match = { id: 'match-id' } as MatchPlayerStat['match'];
  stat.team = { id: teamId } as Team;
  stat.player = { id: playerId } as PlayerProfile;
  stat.didPlay = false;
  stat.goals = 0;
  stat.assists = 0;
  stat.yellowCards = 0;
  stat.redCards = 0;
  stat.isMvp = false;
  return stat;
}
