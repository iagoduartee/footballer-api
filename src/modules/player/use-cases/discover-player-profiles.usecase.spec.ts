import { DiscoverPlayersSort } from '../enums/discover-players-sort.enum';
import { PlayerPosition } from '../enums/player-position.enum';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import { DiscoverPlayerProfilesUseCase } from './discover-player-profiles.usecase';

describe('DiscoverPlayerProfilesUseCase', () => {
  const playerProfileRepositoryMock = {
    discover: jest.fn(),
    countDiscover: jest.fn(),
  };
  const playerProfileRepository =
    playerProfileRepositoryMock as unknown as PlayerProfileRepository;
  let useCase: DiscoverPlayerProfilesUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new DiscoverPlayerProfilesUseCase(playerProfileRepository);
  });

  it('returns mapped players and total', async () => {
    playerProfileRepositoryMock.discover.mockResolvedValue([
      {
        id: 'player-1',
        name: 'João Silva',
        position: 'Pivo',
        averageRating: 8.5,
        totalGoals: 12,
        totalAssists: 5,
        mvpCount: 3,
        teamName: 'Time A',
        birthdate: '2000-01-15',
        city: 'São Paulo',
        state: 'SP',
        isAvailableForOffers: true,
      },
    ]);
    playerProfileRepositoryMock.countDiscover.mockResolvedValue(19);

    const result = await useCase.execute({
      position: [PlayerPosition.PIVO],
      minRating: 6.5,
      maxAge: 35,
      isAvailableForOffers: true,
      sort: DiscoverPlayersSort.RATING_DESC,
    });

    expect(result.total).toBe(19);
    expect(result.players).toHaveLength(1);
    expect(result.players[0]).toMatchObject({
      id: 'player-1',
      name: 'João Silva',
      position: 'Pivo',
      averageRating: 8.5,
      totalGoals: 12,
      totalAssists: 5,
      mvpCount: 3,
      teamName: 'Time A',
      city: 'São Paulo',
      state: 'SP',
      isAvailableForOffers: true,
    });
    expect(result.players[0].age).toBeGreaterThan(0);
    expect(playerProfileRepositoryMock.discover).toHaveBeenCalledWith(
      expect.objectContaining({
        positionLabels: ['Pivo'],
        minRating: 6.5,
        isAvailableForOffers: true,
        sort: DiscoverPlayersSort.RATING_DESC,
        minBirthdate: expect.any(Date),
      }),
      50,
    );
    expect(playerProfileRepositoryMock.countDiscover).toHaveBeenCalledWith(
      expect.objectContaining({
        positionLabels: ['Pivo'],
        minRating: 6.5,
      }),
    );
  });

  it('maps multiple positions to canonical labels', async () => {
    playerProfileRepositoryMock.discover.mockResolvedValue([]);
    playerProfileRepositoryMock.countDiscover.mockResolvedValue(0);

    await useCase.execute({
      position: [PlayerPosition.PIVO, PlayerPosition.GOLEIRO],
    });

    expect(playerProfileRepositoryMock.discover).toHaveBeenCalledWith(
      expect.objectContaining({
        positionLabels: ['Pivo', 'Goleiro'],
      }),
      50,
    );
  });

  it('defaults sort to rating_desc when omitted', async () => {
    playerProfileRepositoryMock.discover.mockResolvedValue([]);
    playerProfileRepositoryMock.countDiscover.mockResolvedValue(0);

    await useCase.execute({});

    expect(playerProfileRepositoryMock.discover).toHaveBeenCalledWith(
      expect.objectContaining({
        sort: DiscoverPlayersSort.RATING_DESC,
      }),
      50,
    );
  });
});
