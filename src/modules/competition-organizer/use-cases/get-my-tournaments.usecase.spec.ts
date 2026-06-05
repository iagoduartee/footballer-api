import { NotFoundException } from '@nestjs/common';
import { MatchRepository } from '../../match/repositories/match.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { CompetitionOrganizer } from '../entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from '../repositories/competition-organizer.repository';
import { GetMyTournamentsUseCase } from './get-my-tournaments.usecase';

describe('GetMyTournamentsUseCase', () => {
  let useCase: GetMyTournamentsUseCase;

  const competitionOrganizerRepositoryMock = {
    findByOwnerUserId: jest.fn(),
  };
  const competitionOrganizerRepository =
    competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository;

  const tournamentRepositoryMock = {
    findByOrganizerId: jest.fn(),
  };
  const tournamentRepository =
    tournamentRepositoryMock as unknown as TournamentRepository;

  const matchRepositoryMock = {
    countByTournamentIds: jest.fn(),
  };
  const matchRepository =
    matchRepositoryMock as unknown as MatchRepository;

  const teamRegistrationRepositoryMock = {
    countByTournamentIdsAndStatus: jest.fn(),
  };
  const teamRegistrationRepository =
    teamRegistrationRepositoryMock as unknown as TeamRegistrationRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetMyTournamentsUseCase(
      competitionOrganizerRepository,
      tournamentRepository,
      matchRepository,
      teamRegistrationRepository,
    );
    matchRepositoryMock.countByTournamentIds.mockResolvedValue(new Map());
    teamRegistrationRepositoryMock.countByTournamentIdsAndStatus.mockResolvedValue(
      new Map(),
    );
  });

  it('throws not found when competition organizer does not exist', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      null,
    );

    await expect(useCase.execute('owner-user-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('returns mapped tournaments with match and approved team counts', async () => {
    const organizer = createOrganizer();
    const tournament = createTournament({
      id: 'tournament-1',
      organizer,
      status: TournamentStatus.IN_PROGRESS,
    });

    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      organizer,
    );
    tournamentRepositoryMock.findByOrganizerId.mockResolvedValue([tournament]);
    matchRepositoryMock.countByTournamentIds.mockResolvedValue(
      new Map([['tournament-1', 8]]),
    );
    teamRegistrationRepositoryMock.countByTournamentIdsAndStatus.mockResolvedValue(
      new Map([['tournament-1', 4]]),
    );

    const result = await useCase.execute('owner-user-id');

    expect(matchRepositoryMock.countByTournamentIds).toHaveBeenCalledWith([
      'tournament-1',
    ]);
    expect(
      teamRegistrationRepositoryMock.countByTournamentIdsAndStatus,
    ).toHaveBeenCalledWith(['tournament-1'], RegistrationStatus.APPROVED);
    expect(result).toEqual([
      {
        id: 'tournament-1',
        name: 'Tournament',
        description: 'Tournament description',
        city: 'São Paulo',
        state: BrazilianState.SP,
        startDate: '2026-06-01T00:00:00.000Z',
        endDate: '2026-06-30T00:00:00.000Z',
        organizerId: organizer.id,
        status: TournamentStatus.IN_PROGRESS,
        createdAt: '2026-05-25T12:00:00.000Z',
        updatedAt: '2026-05-25T12:00:00.000Z',
        totalMatches: 8,
        approvedTeams: 4,
      },
    ]);
  });

  it('returns empty array when organizer has no tournaments', async () => {
    const organizer = createOrganizer();

    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      organizer,
    );
    tournamentRepositoryMock.findByOrganizerId.mockResolvedValue([]);

    const result = await useCase.execute('owner-user-id');

    expect(result).toEqual([]);
    expect(matchRepositoryMock.countByTournamentIds).not.toHaveBeenCalled();
  });
});

function createOrganizer(): CompetitionOrganizer {
  return {
    id: 'organizer-id',
    name: 'Organizer',
    owner: { id: 'owner-user-id' },
  } as CompetitionOrganizer;
}

function createTournament(input: {
  id: string;
  organizer: CompetitionOrganizer;
  status: TournamentStatus;
}): Tournament {
  return {
    id: input.id,
    name: 'Tournament',
    description: 'Tournament description',
    city: 'São Paulo',
    state: BrazilianState.SP,
    startDate: new Date('2026-06-01T00:00:00.000Z'),
    endDate: new Date('2026-06-30T00:00:00.000Z'),
    organizer: input.organizer,
    status: input.status,
    createdAt: new Date('2026-05-25T12:00:00.000Z'),
    updatedAt: new Date('2026-05-25T12:00:00.000Z'),
  } as Tournament;
}
