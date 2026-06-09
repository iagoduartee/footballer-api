import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { TournamentRepository } from '../repositories/tournament.repository';
import { CancelTournamentAsOrganizerUseCase } from './cancel-tournament-as-organizer.usecase';

describe('CancelTournamentAsOrganizerUseCase', () => {
  let useCase: CancelTournamentAsOrganizerUseCase;

  const competitionOrganizerRepositoryMock = {
    findByOwnerUserId: jest.fn(),
  };
  const tournamentRepositoryMock = {
    findById: jest.fn(),
    save: jest.fn(),
  };
  const matchRepositoryMock = {
    cancelUnresolvedByTournamentId: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CancelTournamentAsOrganizerUseCase(
      competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository,
      tournamentRepositoryMock as unknown as TournamentRepository,
      matchRepositoryMock as unknown as MatchRepository,
    );
    matchRepositoryMock.cancelUnresolvedByTournamentId.mockResolvedValue(0);
    tournamentRepositoryMock.save.mockImplementation(async (value) => value);
  });

  it('cancels an upcoming tournament and pending matches', async () => {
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

    const result = await useCase.executeByUserId('user-1', 't-1');

    expect(result.status).toBe(TournamentStatus.CANCELED);
    expect(matchRepositoryMock.cancelUnresolvedByTournamentId).toHaveBeenCalledWith('t-1');
    expect(tournamentRepositoryMock.save).toHaveBeenCalled();
  });

  it('throws when tournament is finished', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue({ id: 'org-1' });
    tournamentRepositoryMock.findById.mockResolvedValue({
      id: 't-1',
      status: TournamentStatus.FINISHED,
      organizer: { id: 'org-1' },
    });

    await expect(useCase.executeByUserId('user-1', 't-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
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
