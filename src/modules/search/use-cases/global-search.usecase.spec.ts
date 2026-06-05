import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { PlayerPosition } from '../../player/enums/player-position.enum';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { GlobalSearchUseCase } from './global-search.usecase';

describe('GlobalSearchUseCase', () => {
  let useCase: GlobalSearchUseCase;

  const playerProfileRepositoryMock = {
    discover: jest.fn(),
    countDiscover: jest.fn(),
    searchByNameForGlobal: jest.fn(),
  };
  const coachProfileRepositoryMock = {
    searchByNameForGlobal: jest.fn(),
    listForGlobal: jest.fn(),
  };
  const teamRepositoryMock = {
    searchByNameForGlobal: jest.fn(),
    listForGlobal: jest.fn(),
  };
  const tournamentRepositoryMock = {
    searchByNameForGlobal: jest.fn(),
    listForGlobal: jest.fn(),
  };

  const playerProfileRepository =
    playerProfileRepositoryMock as unknown as PlayerProfileRepository;
  const coachProfileRepository =
    coachProfileRepositoryMock as unknown as CoachProfileRepository;
  const teamRepository = teamRepositoryMock as unknown as TeamRepository;
  const tournamentRepository =
    tournamentRepositoryMock as unknown as TournamentRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GlobalSearchUseCase(
      playerProfileRepository,
      coachProfileRepository,
      teamRepository,
      tournamentRepository,
    );
  });

  it('searches players with discover and other entities by name when q is provided', async () => {
    playerProfileRepositoryMock.discover.mockResolvedValue([
      {
        id: 'player-1',
        name: 'Iago Silva',
        position: 'Pivo',
        averageRating: 8.5,
        totalGoals: 12,
        totalAssists: 5,
        mvpCount: 3,
        teamName: 'Iago FC',
        birthdate: '2000-01-15',
        city: 'São Paulo',
        state: 'SP',
        isAvailableForOffers: true,
      },
    ]);
    playerProfileRepositoryMock.countDiscover.mockResolvedValue(19);
    coachProfileRepositoryMock.searchByNameForGlobal.mockResolvedValue([
      {
        id: 'coach-1',
        name: 'Iago Coach',
        currentTeamName: 'Iago FC',
      },
    ]);
    teamRepositoryMock.searchByNameForGlobal.mockResolvedValue([
      {
        id: 'team-1',
        name: 'Iago FC',
        city: 'São Paulo',
        state: BrazilianState.SP,
      },
    ]);
    tournamentRepositoryMock.searchByNameForGlobal.mockResolvedValue([
      {
        id: 'tournament-1',
        name: 'Copa Iago',
        city: 'São Paulo',
        state: BrazilianState.SP,
        status: TournamentStatus.UPCOMING,
      },
    ]);

    const result = await useCase.execute({ q: 'Iago' });

    expect(playerProfileRepositoryMock.discover).toHaveBeenCalledWith(
      expect.objectContaining({ q: 'Iago' }),
      50,
    );
    expect(playerProfileRepositoryMock.countDiscover).toHaveBeenCalled();
    expect(coachProfileRepositoryMock.searchByNameForGlobal).toHaveBeenCalledWith(
      'Iago',
      5,
    );
    expect(coachProfileRepositoryMock.listForGlobal).not.toHaveBeenCalled();
    expect(result.playersTotal).toBe(19);
    expect(result.players[0]).toMatchObject({
      id: 'player-1',
      name: 'Iago Silva',
      totalGoals: 12,
      mvpCount: 3,
    });
    expect(result.coaches).toHaveLength(1);
    expect(result.teams).toHaveLength(1);
    expect(result.tournaments).toHaveLength(1);
  });

  it('searches only players when q is absent but player filters are present', async () => {
    playerProfileRepositoryMock.discover.mockResolvedValue([]);
    playerProfileRepositoryMock.countDiscover.mockResolvedValue(0);

    const result = await useCase.execute({
      position: [PlayerPosition.FIXO],
      minRating: 6.5,
    });

    expect(playerProfileRepositoryMock.discover).toHaveBeenCalledWith(
      expect.objectContaining({
        positionLabels: ['Fixo'],
        minRating: 6.5,
      }),
      50,
    );
    expect(coachProfileRepositoryMock.searchByNameForGlobal).not.toHaveBeenCalled();
    expect(coachProfileRepositoryMock.listForGlobal).not.toHaveBeenCalled();
    expect(result.coaches).toEqual([]);
    expect(result.teams).toEqual([]);
    expect(result.tournaments).toEqual([]);
  });

  it('returns browse-all results when neither q nor player filters are provided', async () => {
    playerProfileRepositoryMock.discover.mockResolvedValue([]);
    playerProfileRepositoryMock.countDiscover.mockResolvedValue(3);
    coachProfileRepositoryMock.listForGlobal.mockResolvedValue([
      { id: 'coach-1', name: 'Coach A', currentTeamName: null },
    ]);
    teamRepositoryMock.listForGlobal.mockResolvedValue([
      {
        id: 'team-1',
        name: 'Team A',
        city: 'São Paulo',
        state: BrazilianState.SP,
      },
    ]);
    tournamentRepositoryMock.listForGlobal.mockResolvedValue([
      {
        id: 'tournament-1',
        name: 'Copa A',
        city: 'São Paulo',
        state: BrazilianState.SP,
        status: TournamentStatus.UPCOMING,
      },
    ]);

    const result = await useCase.execute({});

    expect(playerProfileRepositoryMock.discover).toHaveBeenCalledWith(
      expect.objectContaining({ sort: 'rating_desc' }),
      50,
    );
    expect(coachProfileRepositoryMock.listForGlobal).toHaveBeenCalledWith(50);
    expect(teamRepositoryMock.listForGlobal).toHaveBeenCalledWith(50);
    expect(tournamentRepositoryMock.listForGlobal).toHaveBeenCalledWith(50);
    expect(coachProfileRepositoryMock.searchByNameForGlobal).not.toHaveBeenCalled();
    expect(result.playersTotal).toBe(3);
    expect(result.coaches).toHaveLength(1);
    expect(result.teams).toHaveLength(1);
    expect(result.tournaments).toHaveLength(1);
  });
});
