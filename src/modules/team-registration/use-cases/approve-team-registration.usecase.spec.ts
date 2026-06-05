import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { TeamRegistration } from '../entities/team-registration.entity';
import { TeamRegistrationRepository } from '../repositories/team-registration.repository';
import { ApproveTeamRegistrationUseCase } from './approve-team-registration.usecase';

describe('ApproveTeamRegistrationUseCase', () => {
  let useCase: ApproveTeamRegistrationUseCase;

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
    useCase = new ApproveTeamRegistrationUseCase(
      teamRegistrationRepository,
      competitionOrganizerRepository,
    );
  });

  it('throws forbidden when organizer does not own tournament', async () => {
    const organizer = createOrganizer('organizer-id');
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      organizer,
    );
    teamRegistrationRepositoryMock.findById.mockResolvedValue(
      createRegistration('other-organizer-id', RegistrationStatus.PENDING),
    );

    await expect(
      useCase.executeByUserId('user-id', 'registration-id'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws bad request when registration is not pending', async () => {
    const organizer = createOrganizer('organizer-id');
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      organizer,
    );
    teamRegistrationRepositoryMock.findById.mockResolvedValue(
      createRegistration('organizer-id', RegistrationStatus.APPROVED),
    );

    await expect(
      useCase.executeByUserId('user-id', 'registration-id'),
    ).rejects.toThrow(BadRequestException);
  });

  it('approves pending registration', async () => {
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

    expect(result.status).toBe(RegistrationStatus.APPROVED);
    expect(teamRegistrationRepositoryMock.save).toHaveBeenCalledWith(
      expect.objectContaining({ status: RegistrationStatus.APPROVED }),
    );
  });

  it('throws not found when registration does not exist', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    teamRegistrationRepositoryMock.findById.mockResolvedValue(null);

    await expect(
      useCase.executeByUserId('user-id', 'registration-id'),
    ).rejects.toThrow(NotFoundException);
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
