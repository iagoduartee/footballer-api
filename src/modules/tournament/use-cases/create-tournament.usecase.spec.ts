import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { TournamentRepository } from '../repositories/tournament.repository';
import { BrazilianState } from '../enums/brazilian-state.enum';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { CreateTournamentUseCase } from './create-tournament.usecase';

describe('CreateTournamentUseCase', () => {
  let useCase: CreateTournamentUseCase;

  const tournamentRepositoryMock = {
    create: jest.fn(),
  };
  const tournamentRepository =
    tournamentRepositoryMock as unknown as TournamentRepository;

  const competitionOrganizerRepositoryMock = {
    findById: jest.fn(),
    findByOwnerUserId: jest.fn(),
  };
  const competitionOrganizerRepository =
    competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreateTournamentUseCase(
      tournamentRepository,
      competitionOrganizerRepository,
    );
  });

  it('throws not found when organizer does not exist', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(null);

    await expect(
      useCase.execute('owner-user-id', {
        name: 'League',
        description: 'Main league',
        city: 'São Paulo',
        state: BrazilianState.SP,
        startDate: '2026-06-01T00:00:00.000Z',
        endDate: '2026-06-30T00:00:00.000Z',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws bad request when end date is before start date', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer(),
    );

    await expect(
      useCase.execute('owner-user-id', {
        name: 'League',
        description: 'Main league',
        city: 'São Paulo',
        state: BrazilianState.SP,
        startDate: '2026-06-30T00:00:00.000Z',
        endDate: '2026-06-01T00:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates tournament with upcoming status by default', async () => {
    const organizer = createOrganizer();
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      organizer,
    );
    tournamentRepositoryMock.create.mockImplementation((tournament) =>
      Promise.resolve({
        ...tournament,
        id: 'tournament-id',
        createdAt: new Date('2026-05-25T12:00:00.000Z'),
        updatedAt: new Date('2026-05-25T12:00:00.000Z'),
      }),
    );

    const result = await useCase.execute('owner-user-id', {
      name: 'League',
      description: 'Main league',
      city: 'São Paulo',
      state: BrazilianState.SP,
      startDate: '2026-06-01T00:00:00.000Z',
      endDate: '2026-06-30T00:00:00.000Z',
    });

    expect(result).toEqual({
      id: 'tournament-id',
      name: 'League',
      description: 'Main league',
      city: 'São Paulo',
      state: BrazilianState.SP,
      startDate: '2026-06-01T00:00:00.000Z',
      endDate: '2026-06-30T00:00:00.000Z',
      organizerId: 'organizer-id',
      status: TournamentStatus.UPCOMING,
      createdAt: '2026-05-25T12:00:00.000Z',
      updatedAt: '2026-05-25T12:00:00.000Z',
    });
    expect(tournamentRepositoryMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'League',
        description: 'Main league',
        city: 'São Paulo',
        state: BrazilianState.SP,
        organizer,
        status: TournamentStatus.UPCOMING,
      }),
    );
  });
});

function createOrganizer(): CompetitionOrganizer {
  return {
    id: 'organizer-id',
    name: 'Organizer',
    owner: { id: 'owner-user-id' },
  } as CompetitionOrganizer;
}
