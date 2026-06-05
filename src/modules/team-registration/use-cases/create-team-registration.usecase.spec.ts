import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Team } from '../../team/entities/team.entity';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { TeamRegistrationRepository } from '../repositories/team-registration.repository';
import { CreateTeamRegistrationUseCase } from './create-team-registration.usecase';

describe('CreateTeamRegistrationUseCase', () => {
  let useCase: CreateTeamRegistrationUseCase;

  const teamRegistrationRepositoryMock = {
    findByTeamIdAndTournamentId: jest.fn(),
    create: jest.fn(),
  };
  const teamRegistrationRepository =
    teamRegistrationRepositoryMock as unknown as TeamRegistrationRepository;

  const tournamentRepositoryMock = {
    findById: jest.fn(),
  };
  const tournamentRepository =
    tournamentRepositoryMock as unknown as TournamentRepository;

  const teamRepositoryMock = {
    findById: jest.fn(),
  };
  const teamRepository = teamRepositoryMock as unknown as TeamRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreateTeamRegistrationUseCase(
      teamRegistrationRepository,
      tournamentRepository,
      teamRepository,
    );
  });

  it('throws not found when tournament does not exist', async () => {
    tournamentRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('team-id', 'tournament-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws bad request when tournament is not upcoming', async () => {
    tournamentRepositoryMock.findById.mockResolvedValue(
      createTournament({ status: TournamentStatus.IN_PROGRESS }),
    );

    await expect(useCase.execute('team-id', 'tournament-id')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws conflict when registration already exists', async () => {
    tournamentRepositoryMock.findById.mockResolvedValue(createTournament());
    teamRepositoryMock.findById.mockResolvedValue(createTeam());
    teamRegistrationRepositoryMock.findByTeamIdAndTournamentId.mockResolvedValue(
      { id: 'existing-id' },
    );

    await expect(useCase.execute('team-id', 'tournament-id')).rejects.toThrow(
      ConflictException,
    );
  });

  it('creates registration with pending status', async () => {
    const tournament = createTournament();
    const team = createTeam();
    tournamentRepositoryMock.findById.mockResolvedValue(tournament);
    teamRepositoryMock.findById.mockResolvedValue(team);
    teamRegistrationRepositoryMock.findByTeamIdAndTournamentId.mockResolvedValue(
      null,
    );
    teamRegistrationRepositoryMock.create.mockImplementation((registration) =>
      Promise.resolve({
        ...registration,
        id: 'registration-id',
      }),
    );

    const result = await useCase.execute('team-id', 'tournament-id');

    expect(result.id).toBe('registration-id');
    expect(result.status).toBe(RegistrationStatus.PENDING);
    expect(teamRegistrationRepositoryMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        status: RegistrationStatus.PENDING,
      }),
    );
  });
});

function createTournament(
  overrides: Partial<Tournament> = {},
): Tournament {
  const tournament = new Tournament();
  tournament.id = 'tournament-id';
  tournament.status = TournamentStatus.UPCOMING;
  Object.assign(tournament, overrides);
  return tournament;
}

function createTeam(): Team {
  const team = new Team();
  team.id = 'team-id';
  return team;
}
