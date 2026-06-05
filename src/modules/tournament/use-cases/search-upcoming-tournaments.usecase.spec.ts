import { Tournament } from '../entities/tournament.entity';
import { BrazilianState } from '../enums/brazilian-state.enum';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { TournamentRepository } from '../repositories/tournament.repository';
import { SearchUpcomingTournamentsUseCase } from './search-upcoming-tournaments.usecase';

describe('SearchUpcomingTournamentsUseCase', () => {
  let useCase: SearchUpcomingTournamentsUseCase;

  const tournamentRepositoryMock = {
    searchUpcoming: jest.fn(),
  };
  const tournamentRepository =
    tournamentRepositoryMock as unknown as TournamentRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new SearchUpcomingTournamentsUseCase(tournamentRepository);
  });

  it('delegates filters to repository and maps results', async () => {
    tournamentRepositoryMock.searchUpcoming.mockResolvedValue([
      createTournament('tournament-1', 'Copa Regional'),
    ]);

    const result = await useCase.execute({
      name: 'regional',
      city: 'São Paulo',
      state: BrazilianState.SP,
    });

    expect(tournamentRepositoryMock.searchUpcoming).toHaveBeenCalledWith(
      {
        name: 'regional',
        city: 'São Paulo',
        state: BrazilianState.SP,
      },
      50,
    );
    expect(result).toEqual([
      {
        id: 'tournament-1',
        name: 'Copa Regional',
        description: 'Tournament description',
        city: 'São Paulo',
        state: BrazilianState.SP,
        startDate: '2026-06-01T00:00:00.000Z',
        endDate: '2026-06-30T00:00:00.000Z',
        organizerId: 'organizer-id',
        status: TournamentStatus.UPCOMING,
        createdAt: '2026-05-25T12:00:00.000Z',
        updatedAt: '2026-05-25T12:00:00.000Z',
      },
    ]);
  });

  it('passes empty filters when query is empty', async () => {
    tournamentRepositoryMock.searchUpcoming.mockResolvedValue([]);

    const result = await useCase.execute({});

    expect(tournamentRepositoryMock.searchUpcoming).toHaveBeenCalledWith(
      { name: undefined, city: undefined, state: undefined },
      50,
    );
    expect(result).toEqual([]);
  });
});

function createTournament(id: string, name: string): Tournament {
  return {
    id,
    name,
    description: 'Tournament description',
    city: 'São Paulo',
    state: BrazilianState.SP,
    startDate: new Date('2026-06-01T00:00:00.000Z'),
    endDate: new Date('2026-06-30T00:00:00.000Z'),
    organizer: { id: 'organizer-id' },
    status: TournamentStatus.UPCOMING,
    createdAt: new Date('2026-05-25T12:00:00.000Z'),
    updatedAt: new Date('2026-05-25T12:00:00.000Z'),
  } as Tournament;
}
