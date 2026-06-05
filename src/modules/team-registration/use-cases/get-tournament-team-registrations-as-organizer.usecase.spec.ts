import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { Team } from '../../team/entities/team.entity';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { User } from '../../user/entities/user.entity';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { TeamRegistration } from '../entities/team-registration.entity';
import { TeamRegistrationRepository } from '../repositories/team-registration.repository';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { GetTournamentTeamRegistrationsAsOrganizerUseCase } from './get-tournament-team-registrations-as-organizer.usecase';

describe('GetTournamentTeamRegistrationsAsOrganizerUseCase', () => {
  let useCase: GetTournamentTeamRegistrationsAsOrganizerUseCase;

  const competitionOrganizerRepositoryMock = {
    findByOwnerUserId: jest.fn(),
  };
  const competitionOrganizerRepository =
    competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository;

  const tournamentRepositoryMock = {
    findById: jest.fn(),
  };
  const tournamentRepository =
    tournamentRepositoryMock as unknown as TournamentRepository;

  const teamRegistrationRepositoryMock = {
    findByTournamentId: jest.fn(),
  };
  const teamRegistrationRepository =
    teamRegistrationRepositoryMock as unknown as TeamRegistrationRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetTournamentTeamRegistrationsAsOrganizerUseCase(
      competitionOrganizerRepository,
      tournamentRepository,
      teamRegistrationRepository,
    );
  });

  it('throws forbidden when tournament belongs to another organizer', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    tournamentRepositoryMock.findById.mockResolvedValue(
      createTournament('other-organizer-id'),
    );

    await expect(
      useCase.executeByUserId('user-id', 'tournament-id'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('returns registrations with team details', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    tournamentRepositoryMock.findById.mockResolvedValue(
      createTournament('organizer-id'),
    );
    teamRegistrationRepositoryMock.findByTournamentId.mockResolvedValue([
      createRegistration(),
    ]);

    const result = await useCase.executeByUserId('user-id', 'tournament-id');

    expect(result).toHaveLength(1);
    expect(result[0].team.id).toBe('team-id');
    expect(teamRegistrationRepositoryMock.findByTournamentId).toHaveBeenCalledWith(
      'tournament-id',
      undefined,
    );
  });

  it('throws not found when tournament does not exist', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    tournamentRepositoryMock.findById.mockResolvedValue(null);

    await expect(
      useCase.executeByUserId('user-id', 'tournament-id'),
    ).rejects.toThrow(NotFoundException);
  });
});

function createOrganizer(id: string): CompetitionOrganizer {
  const organizer = new CompetitionOrganizer();
  organizer.id = id;
  return organizer;
}

function createTournament(organizerId: string): Tournament {
  const tournament = new Tournament();
  tournament.id = 'tournament-id';
  tournament.organizer = createOrganizer(organizerId);
  return tournament;
}

function createRegistration(): TeamRegistration {
  const registration = new TeamRegistration();
  registration.id = 'registration-id';
  registration.status = RegistrationStatus.PENDING;
  registration.tournament = createTournament('organizer-id');
  const team = new Team();
  team.id = 'team-id';
  team.name = 'Team A';
  const coach = new CoachProfile();
  coach.id = 'coach-id';
  const user = new User();
  user.name = 'Coach Name';
  coach.user = user;
  team.coach = coach;
  registration.team = team;
  return registration;
}
