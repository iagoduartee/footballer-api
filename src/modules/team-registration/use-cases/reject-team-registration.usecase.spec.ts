import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { TeamRegistration } from '../entities/team-registration.entity';
import { TeamRegistrationRepository } from '../repositories/team-registration.repository';
import { RejectTeamRegistrationUseCase } from './reject-team-registration.usecase';

describe('RejectTeamRegistrationUseCase', () => {
  let useCase: RejectTeamRegistrationUseCase;

  const teamRegistrationRepositoryMock = {
    findById: jest.fn(),
    save: jest.fn(),
  };
  const teamRegistrationRepository =
    teamRegistrationRepositoryMock as unknown as TeamRegistrationRepository;

  const competitionOrganizerRepositoryMock = {
    findByOwnerUserId: jest.fn(),
  };
  const competitionOrganizerRepository =
    competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new RejectTeamRegistrationUseCase(
      teamRegistrationRepository,
      competitionOrganizerRepository,
    );
  });

  it('rejects pending registration', async () => {
    const organizer = createOrganizer('organizer-id');
    const registration = createRegistration(
      'organizer-id',
      RegistrationStatus.PENDING,
    );
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      organizer,
    );
    teamRegistrationRepositoryMock.findById.mockResolvedValue(registration);
    teamRegistrationRepositoryMock.save.mockImplementation((entity) =>
      Promise.resolve(entity),
    );

    const result = await useCase.executeByUserId('user-id', 'registration-id');

    expect(result.status).toBe(RegistrationStatus.REJECTED);
  });

  it('throws forbidden when organizer does not own tournament', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    teamRegistrationRepositoryMock.findById.mockResolvedValue(
      createRegistration('other-organizer-id', RegistrationStatus.PENDING),
    );

    await expect(
      useCase.executeByUserId('user-id', 'registration-id'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws bad request when registration is not pending', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    teamRegistrationRepositoryMock.findById.mockResolvedValue(
      createRegistration('organizer-id', RegistrationStatus.REJECTED),
    );

    await expect(
      useCase.executeByUserId('user-id', 'registration-id'),
    ).rejects.toThrow(BadRequestException);
  });
});

function createOrganizer(id: string): CompetitionOrganizer {
  const organizer = new CompetitionOrganizer();
  organizer.id = id;
  return organizer;
}

function createRegistration(
  organizerId: string,
  status: RegistrationStatus,
): TeamRegistration {
  const registration = new TeamRegistration();
  registration.id = 'registration-id';
  registration.status = status;
  const tournament = new Tournament();
  tournament.id = 'tournament-id';
  tournament.organizer = createOrganizer(organizerId);
  registration.tournament = tournament;
  registration.team = { id: 'team-id' } as TeamRegistration['team'];
  return registration;
}
