import {
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizer } from '../../competition-organizer/entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { Match } from '../entities/match.entity';
import { MatchRepository } from '../repositories/match.repository';
import { TeamMembership } from '../../team-membership/entities/team-membership.entity';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { Team } from '../../team/entities/team.entity';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { User } from '../../user/entities/user.entity';
import { MatchEventRepository } from '../../match-event/repositories/match-event.repository';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { MatchStatus } from '../enums/match-status.enum';
import { GetMatchFinalizationContextAsOrganizerUseCase } from './get-match-finalization-context-as-organizer.usecase';

describe('GetMatchFinalizationContextAsOrganizerUseCase', () => {
  let useCase: GetMatchFinalizationContextAsOrganizerUseCase;

  const competitionOrganizerRepositoryMock = {
    findByOwnerUserId: jest.fn(),
  };
  const competitionOrganizerRepository =
    competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository;

  const matchRepositoryMock = {
    findById: jest.fn(),
  };
  const matchRepository = matchRepositoryMock as unknown as MatchRepository;

  const teamMembershipRepositoryMock = {
    findAllByTeamId: jest.fn(),
  };
  const teamMembershipRepository =
    teamMembershipRepositoryMock as unknown as TeamMembershipRepository;

  const matchEventRepositoryMock = {
    findByMatchId: jest.fn(),
  };
  const matchEventRepository =
    matchEventRepositoryMock as unknown as MatchEventRepository;

  const matchPlayerStatRepositoryMock = {
    findByMatchId: jest.fn(),
  };
  const matchPlayerStatRepository =
    matchPlayerStatRepositoryMock as unknown as MatchPlayerStatRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetMatchFinalizationContextAsOrganizerUseCase(
      competitionOrganizerRepository,
      matchRepository,
      teamMembershipRepository,
      matchEventRepository,
      matchPlayerStatRepository,
    );
    matchEventRepositoryMock.findByMatchId.mockResolvedValue([]);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);
  });

  it('throws not found when organizer does not exist', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(null);

    await expect(
      useCase.executeByUserId('user-id', 'match-id'),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws not found when match does not exist', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(null);

    await expect(
      useCase.executeByUserId('user-id', 'match-id'),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws forbidden when organizer does not own match tournament', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(createMatch('other-organizer-id'));

    await expect(
      useCase.executeByUserId('user-id', 'match-id'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('returns context with active players from both teams', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(createMatch('organizer-id'));
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([createMembership('player-a-1', 'Player A1', 'FW')])
      .mockResolvedValueOnce([createMembership('player-b-1', 'Player B1', 'MF')]);

    const result = await useCase.executeByUserId('user-id', 'match-id');

    expect(result.teamA.players).toHaveLength(1);
    expect(result.teamA.players[0].name).toBe('Player A1');
    expect(result.teamA.players[0].position).toBe('FW');
    expect(result.teamB.players).toHaveLength(1);
    expect(result.teamB.players[0].name).toBe('Player B1');
    expect(result.teamB.players[0].position).toBe('MF');
  });

  it('returns empty players when team has no active memberships', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(
      createOrganizer('organizer-id'),
    );
    matchRepositoryMock.findById.mockResolvedValue(createMatch('organizer-id'));
    teamMembershipRepositoryMock.findAllByTeamId
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);

    const result = await useCase.executeByUserId('user-id', 'match-id');

    expect(result.teamA.players).toEqual([]);
    expect(result.teamB.players).toEqual([]);
  });
});

function createOrganizer(id: string): CompetitionOrganizer {
  const organizer = new CompetitionOrganizer();
  organizer.id = id;
  return organizer;
}

function createMatch(organizerId: string): Match {
  const match = new Match();
  match.id = 'match-id';
  const tournament = new Tournament();
  tournament.id = 'tournament-id';
  tournament.organizer = createOrganizer(organizerId);
  match.tournament = tournament;
  match.teamA = createTeam('team-a-id', 'Team A', 'coach-a-id', 'Coach A');
  match.teamB = createTeam('team-b-id', 'Team B', 'coach-b-id', 'Coach B');
  match.matchDate = null;
  match.location = null;
  match.teamAScore = null;
  match.teamBScore = null;
  match.status = null;
  return match;
}

function createTeam(
  teamId: string,
  teamName: string,
  coachId: string,
  coachName: string,
): Team {
  const team = new Team();
  team.id = teamId;
  team.name = teamName;
  const coach = new CoachProfile();
  coach.id = coachId;
  const user = new User();
  user.name = coachName;
  coach.user = user;
  team.coach = coach;
  return team;
}

function createMembership(
  playerId: string,
  playerName: string,
  position: string | null = null,
): TeamMembership {
  const membership = new TeamMembership();
  membership.id = `membership-${playerId}`;
  membership.team = new Team();
  membership.player = {
    id: playerId,
    position,
    user: {
      name: playerName,
      username: null,
    },
  } as TeamMembership['player'];
  membership.joinedAt = new Date('2026-01-01T00:00:00.000Z');
  membership.leftAt = null;
  return membership;
}
