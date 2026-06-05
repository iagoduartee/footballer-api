import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistration } from '../../team-registration/entities/team-registration.entity';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { Team } from '../../team/entities/team.entity';
import { TeamRepository } from '../../team/repositories/team.repository';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { MatchStatus } from '../enums/match-status.enum';
import { MatchRepository } from '../repositories/match.repository';
import { CreateTournamentMatchAsOrganizerUseCase } from './create-tournament-match-as-organizer.usecase';

describe('CreateTournamentMatchAsOrganizerUseCase', () => {
  let useCase: CreateTournamentMatchAsOrganizerUseCase;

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

  const teamRepositoryMock = {
    findById: jest.fn(),
  };
  const teamRepository = teamRepositoryMock as unknown as TeamRepository;

  const teamRegistrationRepositoryMock = {
    findByTeamIdAndTournamentId: jest.fn(),
  };
  const teamRegistrationRepository =
    teamRegistrationRepositoryMock as unknown as TeamRegistrationRepository;

  const matchRepositoryMock = {
    create: jest.fn(),
  };
  const matchRepository = matchRepositoryMock as unknown as MatchRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreateTournamentMatchAsOrganizerUseCase(
      competitionOrganizerRepository,
      tournamentRepository,
      teamRepository,
      teamRegistrationRepository,
      matchRepository,
    );
  });

  it('throws forbidden when organizer does not own tournament', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    tournamentRepositoryMock.findById.mockResolvedValue(
      createTournament('other-organizer-id'),
    );

    await expect(
      useCase.executeByUserId('user-id', 'tournament-id', {
        teamAId: 'team-a-id',
        teamBId: 'team-b-id',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws bad request when teamA and teamB are the same', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    tournamentRepositoryMock.findById.mockResolvedValue(
      createTournament('organizer-id'),
    );

    await expect(
      useCase.executeByUserId('user-id', 'tournament-id', {
        teamAId: 'same-team-id',
        teamBId: 'same-team-id',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws bad request when team is not approved in tournament', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    tournamentRepositoryMock.findById.mockResolvedValue(
      createTournament('organizer-id'),
    );
    teamRepositoryMock.findById.mockImplementation((id: string) =>
      Promise.resolve(createTeam(id)),
    );
    teamRegistrationRepositoryMock.findByTeamIdAndTournamentId.mockResolvedValue(
      createRegistration(RegistrationStatus.PENDING),
    );

    await expect(
      useCase.executeByUserId('user-id', 'tournament-id', {
        teamAId: 'team-a-id',
        teamBId: 'team-b-id',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates match with created status and null scores', async () => {
    const tournament = createTournament('organizer-id');
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    tournamentRepositoryMock.findById.mockResolvedValue(tournament);
    teamRepositoryMock.findById.mockImplementation((id: string) =>
      Promise.resolve(createTeam(id)),
    );
    teamRegistrationRepositoryMock.findByTeamIdAndTournamentId.mockResolvedValue(
      createRegistration(RegistrationStatus.APPROVED),
    );
    matchRepositoryMock.create.mockImplementation((match) =>
      Promise.resolve({
        ...match,
        id: 'match-id',
      }),
    );

    const result = await useCase.executeByUserId('user-id', 'tournament-id', {
      teamAId: 'team-a-id',
      teamBId: 'team-b-id',
      matchDate: '2026-06-15T18:00:00.000Z',
      location: '  Arena Central  ',
    });

    expect(result.id).toBe('match-id');
    expect(result.status).toBe(MatchStatus.CREATED);
    expect(result.teamAScore).toBeNull();
    expect(result.teamBScore).toBeNull();
    expect(result.location).toBe('Arena Central');
    expect(matchRepositoryMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        status: MatchStatus.CREATED,
        teamAScore: null,
        teamBScore: null,
      }),
    );
  });

  it('throws not found when tournament does not exist', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    tournamentRepositoryMock.findById.mockResolvedValue(null);

    await expect(
      useCase.executeByUserId('user-id', 'tournament-id', {
        teamAId: 'team-a-id',
        teamBId: 'team-b-id',
      }),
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

function createTeam(id: string): Team {
  const team = new Team();
  team.id = id;
  return team;
}

function createRegistration(status: RegistrationStatus): TeamRegistration {
  const registration = new TeamRegistration();
  registration.status = status;
  return registration;
}
