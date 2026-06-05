import { NotFoundException } from '@nestjs/common';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { Match } from '../../match/entities/match.entity';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistration } from '../../team-registration/entities/team-registration.entity';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { Team } from '../../team/entities/team.entity';
import { User } from '../../user/entities/user.entity';
import { BrazilianState } from '../enums/brazilian-state.enum';
import { TournamentStatus } from '../enums/tournament-status.enum';
import { Tournament } from '../entities/tournament.entity';
import { TournamentRepository } from '../repositories/tournament.repository';
import { FindTournamentByIdUseCase } from './find-tournament-by-id.usecase';

describe('FindTournamentByIdUseCase', () => {
  let useCase: FindTournamentByIdUseCase;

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

  const matchRepositoryMock = {
    findAllByTournamentId: jest.fn(),
  };
  const matchRepository = matchRepositoryMock as unknown as MatchRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new FindTournamentByIdUseCase(
      tournamentRepository,
      teamRegistrationRepository,
      matchRepository,
    );
  });

  it('throws not found when tournament does not exist', async () => {
    tournamentRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('tournament-id')).rejects.toThrow(
      NotFoundException,
    );
    expect(teamRegistrationRepositoryMock.findByTournamentId).not.toHaveBeenCalled();
    expect(matchRepositoryMock.findAllByTournamentId).not.toHaveBeenCalled();
  });

  it('returns empty participatingTeams and matches when none exist', async () => {
    tournamentRepositoryMock.findById.mockResolvedValue(createTournament());
    teamRegistrationRepositoryMock.findByTournamentId.mockResolvedValue([]);
    matchRepositoryMock.findAllByTournamentId.mockResolvedValue([]);

    const result = await useCase.execute('tournament-id');

    expect(result.participatingTeams).toEqual([]);
    expect(result.matches).toEqual([]);
    expect(teamRegistrationRepositoryMock.findByTournamentId).toHaveBeenCalledWith(
      'tournament-id',
      RegistrationStatus.APPROVED,
    );
    expect(matchRepositoryMock.findAllByTournamentId).toHaveBeenCalledWith(
      'tournament-id',
    );
  });

  it('returns tournament with approved participating teams and matches', async () => {
    tournamentRepositoryMock.findById.mockResolvedValue(createTournament());
    teamRegistrationRepositoryMock.findByTournamentId.mockResolvedValue([
      createApprovedRegistration(),
    ]);
    matchRepositoryMock.findAllByTournamentId.mockResolvedValue([createMatch()]);

    const result = await useCase.execute('tournament-id');

    expect(result.id).toBe('tournament-id');
    expect(result.name).toBe('Copa Regional');
    expect(result.participatingTeams).toHaveLength(1);
    expect(result.participatingTeams[0]).toEqual({
      id: 'team-id',
      name: 'Time Alpha',
      coach: {
        id: 'coach-id',
        name: 'Coach Name',
      },
    });
    expect(result.matches).toHaveLength(1);
    expect(result.matches[0]).toEqual({
      id: 'match-id',
      tournamentId: 'tournament-id',
      teamA: {
        id: 'team-a-id',
        name: 'Team A',
        coach: {
          id: 'team-a-coach-id',
          name: 'Team A Coach',
        },
      },
      teamB: {
        id: 'team-b-id',
        name: 'Team B',
        coach: {
          id: 'team-b-coach-id',
          name: 'Team B Coach',
        },
      },
      matchDate: '2026-06-15T18:00:00.000Z',
      location: 'Arena',
      teamAScore: null,
      teamBScore: null,
      status: MatchStatus.CREATED,
    });
  });
});

function createTournament(): Tournament {
  const tournament = new Tournament();
  tournament.id = 'tournament-id';
  tournament.name = 'Copa Regional';
  tournament.description = 'Description';
  tournament.city = 'São Paulo';
  tournament.state = BrazilianState.SP;
  tournament.startDate = new Date('2026-06-01T00:00:00.000Z');
  tournament.endDate = new Date('2026-06-30T00:00:00.000Z');
  tournament.status = TournamentStatus.UPCOMING;
  tournament.createdAt = new Date('2026-05-01T00:00:00.000Z');
  tournament.updatedAt = new Date('2026-05-01T00:00:00.000Z');
  const organizer = new CompetitionOrganizer();
  organizer.id = 'organizer-id';
  tournament.organizer = organizer;
  return tournament;
}

function createApprovedRegistration(): TeamRegistration {
  const registration = new TeamRegistration();
  registration.id = 'registration-id';
  registration.status = RegistrationStatus.APPROVED;
  const team = new Team();
  team.id = 'team-id';
  team.name = 'Time Alpha';
  const coach = new CoachProfile();
  coach.id = 'coach-id';
  const user = new User();
  user.name = 'Coach Name';
  coach.user = user;
  team.coach = coach;
  registration.team = team;
  registration.tournament = createTournament();
  return registration;
}

function createMatch(): Match {
  const match = new Match();
  match.id = 'match-id';
  match.tournament = createTournament();
  const teamA = new Team();
  teamA.id = 'team-a-id';
  teamA.name = 'Team A';
  const teamACoach = new CoachProfile();
  teamACoach.id = 'team-a-coach-id';
  const teamACoachUser = new User();
  teamACoachUser.name = 'Team A Coach';
  teamACoach.user = teamACoachUser;
  teamA.coach = teamACoach;
  match.teamA = teamA;

  const teamB = new Team();
  teamB.id = 'team-b-id';
  teamB.name = 'Team B';
  const teamBCoach = new CoachProfile();
  teamBCoach.id = 'team-b-coach-id';
  const teamBCoachUser = new User();
  teamBCoachUser.name = 'Team B Coach';
  teamBCoach.user = teamBCoachUser;
  teamB.coach = teamBCoach;
  match.teamB = teamB;
  match.matchDate = new Date('2026-06-15T18:00:00.000Z');
  match.location = 'Arena';
  match.teamAScore = null;
  match.teamBScore = null;
  match.status = MatchStatus.CREATED;
  return match;
}
