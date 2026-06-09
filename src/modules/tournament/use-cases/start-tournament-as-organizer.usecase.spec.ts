import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { TournamentRepository } from '../repositories/tournament.repository';
import { StartTournamentAsOrganizerUseCase } from './start-tournament-as-organizer.usecase';

describe('StartTournamentAsOrganizerUseCase', () => {
  let useCase: StartTournamentAsOrganizerUseCase;

  const competitionOrganizerRepositoryMock = {
    findByOwnerUserId: jest.fn(),
  };
  const tournamentRepositoryMock = {
    findById: jest.fn(),
    save: jest.fn(),
  };
  const teamRegistrationRepositoryMock = {
    findByTournamentId: jest.fn(),
  };
  const matchRepositoryMock = {
    countByTournamentIds: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new StartTournamentAsOrganizerUseCase(
      competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository,
      tournamentRepositoryMock as unknown as TournamentRepository,
      teamRegistrationRepositoryMock as unknown as TeamRegistrationRepository,
      matchRepositoryMock as unknown as MatchRepository,
    );
  });

  it('throws when tournament is not upcoming', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue({ id: 'org-1' });
    tournamentRepositoryMock.findById.mockResolvedValue({
      id: 't-1',
      status: TournamentStatus.IN_PROGRESS,
      organizer: { id: 'org-1' },
    });

    await expect(useCase.executeByUserId('user-1', 't-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('starts tournament when requirements are met', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue({ id: 'org-1' });
    const tournament = {
      id: 't-1',
      name: 'Copa',
      status: TournamentStatus.UPCOMING,
      organizer: { id: 'org-1', name: 'Org' },
      startDate: new Date(),
      endDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      championTeam: null,
      startedAt: null,
      finishedAt: null,
    };
    tournamentRepositoryMock.findById.mockResolvedValue(tournament);
    teamRegistrationRepositoryMock.findByTournamentId.mockResolvedValue([
      { status: RegistrationStatus.APPROVED },
      { status: RegistrationStatus.APPROVED },
    ]);
    matchRepositoryMock.countByTournamentIds.mockResolvedValue(new Map([['t-1', 1]]));
    tournamentRepositoryMock.save.mockImplementation(async (value) => value);

    const result = await useCase.executeByUserId('user-1', 't-1');

    expect(result.status).toBe(TournamentStatus.IN_PROGRESS);
    expect(tournamentRepositoryMock.save).toHaveBeenCalled();
  });

  it('throws forbidden when organizer does not own tournament', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue({ id: 'org-1' });
    tournamentRepositoryMock.findById.mockResolvedValue({
      id: 't-1',
      status: TournamentStatus.UPCOMING,
      organizer: { id: 'org-2' },
    });

    await expect(useCase.executeByUserId('user-1', 't-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('throws not found when organizer is missing', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(null);

    await expect(useCase.executeByUserId('user-1', 't-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
