import { NotFoundException } from '@nestjs/common';
import { MatchStatus } from '../enums/match-status.enum';
import { MatchRepository } from '../repositories/match.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { GetTeamMatchesUseCase } from './get-team-matches.usecase';

describe('GetTeamMatchesUseCase', () => {
  const teamId = 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

  const teamRepositoryMock = {
    findById: jest.fn(),
  };
  const matchRepositoryMock = {
    findRecentByTeamId: jest.fn(),
    findUpcomingByTeamId: jest.fn(),
  };

  const useCase = new GetTeamMatchesUseCase(
    teamRepositoryMock as unknown as TeamRepository,
    matchRepositoryMock as unknown as MatchRepository,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws when the team does not exist', async () => {
    teamRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute(teamId)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(matchRepositoryMock.findRecentByTeamId).not.toHaveBeenCalled();
  });

  it('returns recent and upcoming matches for the team', async () => {
    teamRepositoryMock.findById.mockResolvedValue({ id: teamId });
    const recentMatch = buildMatch('recent-1', MatchStatus.FINISHED, 3, 1);
    const upcomingMatch = buildMatch(
      'upcoming-1',
      MatchStatus.CREATED,
      null,
      null,
    );
    matchRepositoryMock.findRecentByTeamId.mockResolvedValue([recentMatch]);
    matchRepositoryMock.findUpcomingByTeamId.mockResolvedValue([upcomingMatch]);

    const result = await useCase.execute(teamId);

    expect(matchRepositoryMock.findRecentByTeamId).toHaveBeenCalledWith(
      teamId,
      8,
    );
    expect(matchRepositoryMock.findUpcomingByTeamId).toHaveBeenCalledWith(
      teamId,
      8,
    );
    expect(result.recent).toEqual([
      expect.objectContaining({
        id: 'recent-1',
        teamAName: 'Atlético',
        teamAScore: 3,
        teamBScore: 1,
        tournamentName: 'Copa',
      }),
    ]);
    expect(result.upcoming[0]).toEqual(
      expect.objectContaining({
        id: 'upcoming-1',
        status: MatchStatus.CREATED,
        teamAScore: null,
      }),
    );
  });
});

function buildMatch(
  id: string,
  status: MatchStatus,
  teamAScore: number | null,
  teamBScore: number | null,
) {
  return {
    id,
    status,
    teamAScore,
    teamBScore,
    matchDate: new Date('2026-06-01T20:30:00.000Z'),
    location: 'Ginásio',
    tournament: { id: 'tournament-1', name: 'Copa' },
    teamA: {
      id: 'team-a',
      name: 'Atlético',
      primaryColor: '#111111',
      secondaryColor: null,
      accentColor: '#ffffff',
    },
    teamB: {
      id: 'team-b',
      name: 'União',
      primaryColor: null,
      secondaryColor: null,
      accentColor: null,
    },
  };
}
