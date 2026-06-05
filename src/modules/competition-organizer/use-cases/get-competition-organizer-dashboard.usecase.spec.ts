import { NotFoundException } from '@nestjs/common';
import { Match } from '../../match/entities/match.entity';
import { MatchRepository } from '../../match/repositories/match.repository';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { CompetitionOrganizer } from '../entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from '../repositories/competition-organizer.repository';
import { GetCompetitionOrganizerDashboardUseCase } from './get-competition-organizer-dashboard.usecase';

describe('GetCompetitionOrganizerDashboardUseCase', () => {
  let useCase: GetCompetitionOrganizerDashboardUseCase;

  const competitionOrganizerRepositoryMock = {
    findById: jest.fn(),
  };
  const competitionOrganizerRepository =
    competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository;

  const tournamentRepositoryMock = {
    findByOrganizerId: jest.fn(),
    findInProgressByOrganizerId: jest.fn(),
  };
  const tournamentRepository =
    tournamentRepositoryMock as unknown as TournamentRepository;

  const matchRepositoryMock = {
    findUpcomingByTournamentId: jest.fn(),
    findRecentByTournamentId: jest.fn(),
  };
  const matchRepository = matchRepositoryMock as unknown as MatchRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetCompetitionOrganizerDashboardUseCase(
      competitionOrganizerRepository,
      tournamentRepository,
      matchRepository,
    );
  });

  it('throws not found when competition organizer does not exist', async () => {
    competitionOrganizerRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('organizer-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('returns dashboard without active tournament', async () => {
    const organizer = createOrganizer();
    competitionOrganizerRepositoryMock.findById.mockResolvedValue(organizer);
    tournamentRepositoryMock.findByOrganizerId.mockResolvedValue([
      createTournament({
        id: 'tournament-1',
        organizer,
        status: TournamentStatus.UPCOMING,
      }),
    ]);
    tournamentRepositoryMock.findInProgressByOrganizerId.mockResolvedValue(
      null,
    );

    const result = await useCase.execute('organizer-id');

    expect(result.organizer.id).toBe('organizer-id');
    expect(result.tournaments).toHaveLength(1);
    expect(result.activeTournament).toBeNull();
    expect(
      matchRepositoryMock.findUpcomingByTournamentId,
    ).not.toHaveBeenCalled();
    expect(matchRepositoryMock.findRecentByTournamentId).not.toHaveBeenCalled();
  });

  it('returns active tournament with upcoming and recent matches', async () => {
    const organizer = createOrganizer();
    const activeTournament = createTournament({
      id: 'active-tournament-id',
      organizer,
      status: TournamentStatus.IN_PROGRESS,
    });
    competitionOrganizerRepositoryMock.findById.mockResolvedValue(organizer);
    tournamentRepositoryMock.findByOrganizerId.mockResolvedValue([
      activeTournament,
    ]);
    tournamentRepositoryMock.findInProgressByOrganizerId.mockResolvedValue(
      activeTournament,
    );
    matchRepositoryMock.findUpcomingByTournamentId.mockResolvedValue([
      createMatch({
        id: 'upcoming-match-id',
        tournament: activeTournament,
        teamAName: 'Team A',
        teamBName: 'Team B',
      }),
    ]);
    matchRepositoryMock.findRecentByTournamentId.mockResolvedValue([
      createMatch({
        id: 'recent-match-id',
        tournament: activeTournament,
        teamAName: 'Team C',
        teamAScore: 2,
        teamBName: 'Team D',
        teamBScore: 1,
      }),
    ]);

    const result = await useCase.execute('organizer-id');

    expect(result.activeTournament?.id).toBe('active-tournament-id');
    expect(result.activeTournament?.status).toBe(TournamentStatus.IN_PROGRESS);
    expect(result.activeTournament?.upcomingMatches[0].teamAName).toBe(
      'Team A',
    );
    expect(result.activeTournament?.recentMatches[0].teamAScore).toBe(2);
    expect(matchRepositoryMock.findUpcomingByTournamentId).toHaveBeenCalledWith(
      'active-tournament-id',
      3,
    );
    expect(matchRepositoryMock.findRecentByTournamentId).toHaveBeenCalledWith(
      'active-tournament-id',
      3,
    );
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

function createMatch(input: {
  id: string;
  tournament: Tournament;
  teamAName: string;
  teamBName: string;
  teamAScore?: number;
  teamBScore?: number;
}): Match {
  return {
    id: input.id,
    tournament: input.tournament,
    teamA: { id: `${input.id}-team-a`, name: input.teamAName },
    teamB: { id: `${input.id}-team-b`, name: input.teamBName },
    matchDate: new Date('2026-05-25T12:00:00.000Z'),
    location: 'Main Stadium',
    teamAScore: input.teamAScore ?? null,
    teamBScore: input.teamBScore ?? null,
  } as Match;
}
