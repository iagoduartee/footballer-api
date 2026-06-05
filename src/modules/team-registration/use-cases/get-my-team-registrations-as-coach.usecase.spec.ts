import { NotFoundException } from '@nestjs/common';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { Team } from '../../team/entities/team.entity';
import { TeamRepository } from '../../team/repositories/team.repository';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { TeamRegistration } from '../entities/team-registration.entity';
import { TeamRegistrationRepository } from '../repositories/team-registration.repository';
import { GetMyTeamRegistrationsAsCoachUseCase } from './get-my-team-registrations-as-coach.usecase';

describe('GetMyTeamRegistrationsAsCoachUseCase', () => {
  let useCase: GetMyTeamRegistrationsAsCoachUseCase;

  const coachProfileRepositoryMock = {
    findByUserId: jest.fn(),
  };
  const coachProfileRepository =
    coachProfileRepositoryMock as unknown as CoachProfileRepository;

  const teamRepositoryMock = {
    findByCoachId: jest.fn(),
  };
  const teamRepository = teamRepositoryMock as unknown as TeamRepository;

  const teamRegistrationRepositoryMock = {
    findByTeamId: jest.fn(),
  };
  const teamRegistrationRepository =
    teamRegistrationRepositoryMock as unknown as TeamRegistrationRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetMyTeamRegistrationsAsCoachUseCase(
      coachProfileRepository,
      teamRepository,
      teamRegistrationRepository,
    );
  });

  it('returns registrations with tournament details', async () => {
    const coach = new CoachProfile();
    coach.id = 'coach-id';
    const team = new Team();
    team.id = 'team-id';
    coachProfileRepositoryMock.findByUserId.mockResolvedValue(coach);
    teamRepositoryMock.findByCoachId.mockResolvedValue(team);
    teamRegistrationRepositoryMock.findByTeamId.mockResolvedValue([
      createRegistration(),
    ]);

    const result = await useCase.executeByUserId('user-id');

    expect(result).toHaveLength(1);
    expect(result[0].tournament.id).toBe('tournament-id');
    expect(teamRegistrationRepositoryMock.findByTeamId).toHaveBeenCalledWith(
      'team-id',
      undefined,
    );
  });

  it('throws not found when coach has no team', async () => {
    coachProfileRepositoryMock.findByUserId.mockResolvedValue(
      Object.assign(new CoachProfile(), { id: 'coach-id' }),
    );
    teamRepositoryMock.findByCoachId.mockResolvedValue(null);

    await expect(useCase.executeByUserId('user-id')).rejects.toThrow(
      NotFoundException,
    );
  });
});

function createRegistration(): TeamRegistration {
  const registration = new TeamRegistration();
  registration.id = 'registration-id';
  registration.status = RegistrationStatus.PENDING;
  const tournament = new Tournament();
  tournament.id = 'tournament-id';
  tournament.name = 'Cup';
  tournament.description = 'Desc';
  tournament.city = 'SP';
  tournament.state = BrazilianState.SP;
  tournament.startDate = new Date('2026-06-01T00:00:00.000Z');
  tournament.endDate = new Date('2026-06-30T00:00:00.000Z');
  tournament.status = TournamentStatus.UPCOMING;
  tournament.createdAt = new Date('2026-05-01T00:00:00.000Z');
  tournament.updatedAt = new Date('2026-05-01T00:00:00.000Z');
  const organizer = new CompetitionOrganizer();
  organizer.id = 'organizer-id';
  tournament.organizer = organizer;
  registration.tournament = tournament;
  registration.team = { id: 'team-id' } as TeamRegistration['team'];
  return registration;
}
