import { NotFoundException } from '@nestjs/common';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { Match } from '../entities/match.entity';
import { MatchStatus } from '../enums/match-status.enum';
import { MatchRepository } from '../repositories/match.repository';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { Team } from '../../team/entities/team.entity';
import { User } from '../../user/entities/user.entity';
import { PlayerAchievement } from '../../player-achievement/entities/player-achievement.entity';
import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';
import { GetPlayerAchievementsByMatchIdUseCase } from '../../player-achievement/use-cases/get-player-achievements-by-match-id.usecase';
import { GetMatchPageDetailUseCase } from './get-match-page-detail.usecase';

describe('GetMatchPageDetailUseCase', () => {
  let useCase: GetMatchPageDetailUseCase;

  const matchRepositoryMock = {
    findById: jest.fn(),
  };
  const matchRepository = matchRepositoryMock as unknown as MatchRepository;

  const matchPlayerStatRepositoryMock = {
    findByMatchIdWhereDidPlay: jest.fn(),
    findByMatchIdWhereIsMvp: jest.fn(),
    findByMatchIdAndPlayerId: jest.fn(),
  };
  const matchPlayerStatRepository =
    matchPlayerStatRepositoryMock as unknown as MatchPlayerStatRepository;

  const playerProfileRepositoryMock = {
    findByUserId: jest.fn(),
  };
  const playerProfileRepository =
    playerProfileRepositoryMock as unknown as PlayerProfileRepository;

  const getPlayerAchievementsByMatchIdUseCaseMock = {
    execute: jest.fn(),
  };
  const getPlayerAchievementsByMatchIdUseCase =
    getPlayerAchievementsByMatchIdUseCaseMock as unknown as GetPlayerAchievementsByMatchIdUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    getPlayerAchievementsByMatchIdUseCaseMock.execute.mockResolvedValue(
      new Map(),
    );
    matchPlayerStatRepositoryMock.findByMatchIdWhereIsMvp.mockResolvedValue(null);
    useCase = new GetMatchPageDetailUseCase(
      matchRepository,
      matchPlayerStatRepository,
      playerProfileRepository,
      getPlayerAchievementsByMatchIdUseCase,
    );
  });

  it('throws not found when match does not exist', async () => {
    matchRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('match-id')).rejects.toThrow(NotFoundException);
  });

  it('returns empty rosters and null mvp for created match', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.CREATED));
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([]);
    matchPlayerStatRepositoryMock.findByMatchIdWhereIsMvp.mockResolvedValue(null);

    const result = await useCase.execute('match-id');

    expect(result.mvp).toBeNull();
    expect(matchPlayerStatRepositoryMock.findByMatchIdWhereIsMvp).toHaveBeenCalledWith(
      'match-id',
    );
    expect(result.teamA.players).toEqual([]);
    expect(result.teamB.players).toEqual([]);
    expect(result.myPlayer).toBeNull();
    expect(result.match.tournament.name).toBe('Copa Test');
  });

  it('returns mvp, rosters by team, and sorted players for finished match', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    const mvpStat = createStat({
      playerId: 'player-a-1',
      name: 'Alpha',
      teamId: 'team-a-id',
      teamName: 'Team A',
      goals: 2,
      assists: 1,
      position: 'FW',
      isMvp: true,
      systemRating: 9.0,
    });
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([
      createStat({
        playerId: 'player-b-2',
        name: 'Zebra',
        teamId: 'team-b-id',
        teamName: 'Team B',
        goals: 0,
        isMvp: false,
        systemRating: 6.5,
      }),
      mvpStat,
    ]);
    matchPlayerStatRepositoryMock.findByMatchIdWhereIsMvp.mockResolvedValue(
      mvpStat,
    );

    const result = await useCase.execute('match-id');

    expect(result.mvp).toEqual({
      playerId: 'player-a-1',
      name: 'Alpha',
      position: 'FW',
      teamId: 'team-a-id',
      teamName: 'Team A',
      goals: 2,
      assists: 1,
      rating: 9,
    });
    expect(result.teamA.players.map((player) => player.name)).toEqual(['Alpha']);
    expect(result.teamB.players.map((player) => player.name)).toEqual(['Zebra']);
    expect(result.teamA.players[0].rating).toBe(9);
    expect(result.teamA.players[0].achievements).toEqual([]);
    expect(result.myPlayer).toBeNull();
  });

  it('maps achievements onto roster players', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    const alphaStat = createStat({
      playerId: 'player-a-1',
      name: 'Alpha',
      teamId: 'team-a-id',
      teamName: 'Team A',
      goals: 2,
      isMvp: true,
      systemRating: 9.0,
    });
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([
      alphaStat,
    ]);
    matchPlayerStatRepositoryMock.findByMatchIdWhereIsMvp.mockResolvedValue(
      alphaStat,
    );
    const achievement = createAchievement(
      'player-a-1',
      PlayerAchievementType.MATCH_MVP,
      null,
    );
    getPlayerAchievementsByMatchIdUseCaseMock.execute.mockResolvedValue(
      new Map([['player-a-1', [achievement]]]),
    );

    const result = await useCase.execute('match-id');

    expect(result.teamA.players[0].achievements).toEqual([
      { achievementType: PlayerAchievementType.MATCH_MVP, value: null },
    ]);
  });

  it('returns mvp without rating when mvp did not play', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    const benchMvp = createStat({
      playerId: 'player-a-1',
      name: 'Alpha',
      teamId: 'team-a-id',
      teamName: 'Team A',
      goals: 0,
      assists: 0,
      position: 'MID',
      isMvp: true,
      systemRating: 9.0,
      didPlay: false,
    });
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([]);
    matchPlayerStatRepositoryMock.findByMatchIdWhereIsMvp.mockResolvedValue(
      benchMvp,
    );

    const result = await useCase.execute('match-id');

    expect(result.mvp).toEqual({
      playerId: 'player-a-1',
      name: 'Alpha',
      position: 'MID',
      teamId: 'team-a-id',
      teamName: 'Team A',
      goals: 0,
      assists: 0,
    });
    expect(result.mvp?.rating).toBeUndefined();
  });

  it('returns null mvp when no player is marked as mvp', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([
      createStat({
        playerId: 'player-a-1',
        name: 'Alpha',
        teamId: 'team-a-id',
        teamName: 'Team A',
        goals: 2,
        isMvp: false,
        systemRating: 9.0,
      }),
    ]);
    matchPlayerStatRepositoryMock.findByMatchIdWhereIsMvp.mockResolvedValue(null);

    const result = await useCase.execute('match-id');

    expect(result.mvp).toBeNull();
  });

  it('returns null myPlayer when userId is omitted', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([]);

    const result = await useCase.execute('match-id');

    expect(result.myPlayer).toBeNull();
    expect(playerProfileRepositoryMock.findByUserId).not.toHaveBeenCalled();
  });

  it('returns null myPlayer when user has no player profile', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([]);
    playerProfileRepositoryMock.findByUserId.mockResolvedValue(null);

    const result = await useCase.execute('match-id', 'coach-user-id');

    expect(result.myPlayer).toBeNull();
    expect(
      matchPlayerStatRepositoryMock.findByMatchIdAndPlayerId,
    ).not.toHaveBeenCalled();
  });

  it('returns null myPlayer when player has no stat in the match', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([]);
    playerProfileRepositoryMock.findByUserId.mockResolvedValue(createPlayer('player-id'));

    const result = await useCase.execute('match-id', 'user-id');

    expect(result.myPlayer).toBeNull();
    expect(matchPlayerStatRepositoryMock.findByMatchIdAndPlayerId).toHaveBeenCalledWith(
      'match-id',
      'player-id',
    );
  });

  it('returns myPlayer with rating when player played', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([]);
    playerProfileRepositoryMock.findByUserId.mockResolvedValue(createPlayer('player-id'));
    matchPlayerStatRepositoryMock.findByMatchIdAndPlayerId.mockResolvedValue(
      createStat({
        playerId: 'player-id',
        name: 'Me',
        teamId: 'team-a-id',
        teamName: 'Team A',
        goals: 1,
        isMvp: false,
        systemRating: 7.5,
      }),
    );

    const result = await useCase.execute('match-id', 'user-id');

    expect(result.myPlayer).toEqual({
      name: 'Me',
      teamId: 'team-a-id',
      teamName: 'Team A',
      rating: 7.5,
      achievements: [],
    });
  });

  it('returns myPlayer without rating when player did not play', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([]);
    playerProfileRepositoryMock.findByUserId.mockResolvedValue(createPlayer('player-id'));
    const benchStat = createStat({
      playerId: 'player-id',
      name: 'Me',
      teamId: 'team-a-id',
      teamName: 'Team A',
      goals: 0,
      isMvp: false,
      systemRating: 7.5,
    });
    benchStat.didPlay = false;
    matchPlayerStatRepositoryMock.findByMatchIdAndPlayerId.mockResolvedValue(
      benchStat,
    );

    const result = await useCase.execute('match-id', 'user-id');

    expect(result.myPlayer).toEqual({
      name: 'Me',
      teamId: 'team-a-id',
      teamName: 'Team A',
      achievements: [],
    });
    expect(result.myPlayer?.rating).toBeUndefined();
  });

  it('maps achievements onto myPlayer', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch(MatchStatus.FINISHED));
    matchPlayerStatRepositoryMock.findByMatchIdWhereDidPlay.mockResolvedValue([]);
    playerProfileRepositoryMock.findByUserId.mockResolvedValue(
      createPlayer('player-id'),
    );
    matchPlayerStatRepositoryMock.findByMatchIdAndPlayerId.mockResolvedValue(
      createStat({
        playerId: 'player-id',
        name: 'Me',
        teamId: 'team-a-id',
        teamName: 'Team A',
        goals: 1,
        isMvp: false,
        systemRating: 7.5,
      }),
    );
    const achievement = createAchievement(
      'player-id',
      PlayerAchievementType.GOAL_CONTRIBUTION,
      1,
    );
    getPlayerAchievementsByMatchIdUseCaseMock.execute.mockResolvedValue(
      new Map([['player-id', [achievement]]]),
    );

    const result = await useCase.execute('match-id', 'user-id');

    expect(result.myPlayer?.achievements).toEqual([
      { achievementType: PlayerAchievementType.GOAL_CONTRIBUTION, value: 1 },
    ]);
  });
});

function createAchievement(
  playerId: string,
  achievementType: PlayerAchievementType,
  value: number | null,
): PlayerAchievement {
  const achievement = new PlayerAchievement();
  achievement.player = { id: playerId } as PlayerProfile;
  achievement.achievementType = achievementType;
  achievement.value = value;
  return achievement;
}

function createMatch(status: MatchStatus): Match {
  const match = new Match();
  match.id = 'match-id';
  match.matchDate = new Date('2026-05-20T18:00:00.000Z');
  match.location = 'Arena';
  match.teamAScore = 2;
  match.teamBScore = 1;
  match.status = status;
  const tournament = new Tournament();
  tournament.id = 'tournament-id';
  tournament.name = 'Copa Test';
  match.tournament = tournament;
  match.teamA = createTeam('team-a-id', 'Team A', 'coach-a-id', 'Coach A');
  match.teamB = createTeam('team-b-id', 'Team B', 'coach-b-id', 'Coach B');
  return match;
}

function createTeam(
  id: string,
  name: string,
  coachId: string,
  coachName: string,
): Team {
  const team = new Team();
  team.id = id;
  team.name = name;
  const coach = new CoachProfile();
  coach.id = coachId;
  const coachUser = new User();
  coachUser.name = coachName;
  coach.user = coachUser;
  team.coach = coach;
  return team;
}

function createPlayer(playerId: string): PlayerProfile {
  const player = new PlayerProfile();
  player.id = playerId;
  return player;
}

function createStat(overrides: {
  playerId: string;
  name: string;
  teamId: string;
  teamName: string;
  goals: number;
  assists?: number;
  position?: string;
  isMvp: boolean;
  systemRating: number | null;
  didPlay?: boolean;
}): MatchPlayerStat {
  const stat = new MatchPlayerStat();
  stat.id = `stat-${overrides.playerId}`;
  stat.didPlay = overrides.didPlay ?? true;
  stat.goals = overrides.goals;
  stat.assists = overrides.assists ?? 0;
  stat.yellowCards = 0;
  stat.redCards = 0;
  stat.isMvp = overrides.isMvp;
  stat.systemRating = overrides.systemRating;
  const player = new PlayerProfile();
  player.id = overrides.playerId;
  player.position = overrides.position ?? 'FW';
  const user = new User();
  user.name = overrides.name;
  player.user = user;
  stat.player = player;
  const team = new Team();
  team.id = overrides.teamId;
  team.name = overrides.teamName;
  stat.team = team;
  return stat;
}
