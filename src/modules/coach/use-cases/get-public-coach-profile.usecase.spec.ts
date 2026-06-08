import { NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { CoachProfileRepository } from '../repositories/coach-profile.repository';
import { GetPublicCoachProfileUseCase } from './get-public-coach-profile.usecase';

describe('GetPublicCoachProfileUseCase', () => {
  let useCase: GetPublicCoachProfileUseCase;

  const coachProfileRepositoryMock = {
    findById: jest.fn(),
  };
  const coachProfileRepository =
    coachProfileRepositoryMock as unknown as CoachProfileRepository;

  const teamRepositoryMock = {
    findByCoachId: jest.fn(),
  };
  const teamRepository = teamRepositoryMock as unknown as TeamRepository;

  const teamMembershipRepositoryMock = {
    findAllByTeamId: jest.fn(),
  };
  const teamMembershipRepository =
    teamMembershipRepositoryMock as unknown as TeamMembershipRepository;

  const matchRepositoryMock = {
    findFinishedByCoachId: jest.fn(),
  };
  const matchRepository = matchRepositoryMock as unknown as MatchRepository;

  const matchPlayerStatRepositoryMock = {
    findAverageSystemRatingByCoachId: jest.fn(),
    findByMatchIdWhereIsMvp: jest.fn(),
  };
  const matchPlayerStatRepository =
    matchPlayerStatRepositoryMock as unknown as MatchPlayerStatRepository;

  const baseCoach = {
    id: 'coach-id',
    licenseLevel: 'A',
    isAvailableForOffers: true,
    user: {
      id: 'user-id',
      name: 'Coach Name',
      email: 'coach@test.com',
      username: 'coachuser',
      birthdate: new Date('1985-03-10'),
      createdAt: null,
      city: 'Rio de Janeiro',
      state: BrazilianState.RJ,
      about: 'Experienced coach',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetPublicCoachProfileUseCase(
      coachProfileRepository,
      teamRepository,
      teamMembershipRepository,
      matchRepository,
      matchPlayerStatRepository,
    );
    teamRepositoryMock.findByCoachId.mockResolvedValue(null);
    teamMembershipRepositoryMock.findAllByTeamId.mockResolvedValue([]);
    matchRepositoryMock.findFinishedByCoachId.mockResolvedValue([]);
    matchPlayerStatRepositoryMock.findAverageSystemRatingByCoachId.mockResolvedValue(
      null,
    );
    matchPlayerStatRepositoryMock.findByMatchIdWhereIsMvp.mockResolvedValue(null);
  });

  it('throws when coach profile is not found', async () => {
    coachProfileRepositoryMock.findById.mockResolvedValue(null);
    await expect(useCase.execute('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('returns public coach profile view', async () => {
    coachProfileRepositoryMock.findById.mockResolvedValue(baseCoach);
    const result = await useCase.execute('coach-id');
    expect(result.coach.id).toBe('coach-id');
    expect(result.coach.user.name).toBe('Coach Name');
    expect(result.team).toBeNull();
    expect(result.stats.matchesCoached).toBe(0);
    expect(result.roster).toEqual([]);
    expect(result.matchHistory).toEqual([]);
  });
});
