import { NotFoundException } from '@nestjs/common';
import { CoachProfile } from '../../coach/entities/coach-profile.entity';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { Team } from '../../team/entities/team.entity';
import { TeamRepository } from '../../team/repositories/team.repository';
import { RegistrationStatus } from '../enums/registration-status.enum';
import { CreateTeamRegistrationAsCoachUseCase } from './create-team-registration-as-coach.usecase';
import { CreateTeamRegistrationUseCase } from './create-team-registration.usecase';

describe('CreateTeamRegistrationAsCoachUseCase', () => {
  let useCase: CreateTeamRegistrationAsCoachUseCase;

  const coachProfileRepositoryMock = {
    findByUserId: jest.fn(),
  };
  const coachProfileRepository =
    coachProfileRepositoryMock as unknown as CoachProfileRepository;

  const teamRepositoryMock = {
    findByCoachId: jest.fn(),
  };
  const teamRepository = teamRepositoryMock as unknown as TeamRepository;

  const createTeamRegistrationUseCaseMock = {
    execute: jest.fn(),
  };
  const createTeamRegistrationUseCase =
    createTeamRegistrationUseCaseMock as unknown as CreateTeamRegistrationUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreateTeamRegistrationAsCoachUseCase(
      coachProfileRepository,
      teamRepository,
      createTeamRegistrationUseCase,
    );
  });

  it('throws not found when coach profile does not exist', async () => {
    coachProfileRepositoryMock.findByUserId.mockResolvedValue(null);

    await expect(
      useCase.executeByUserId('user-id', 'tournament-id'),
    ).rejects.toThrow(NotFoundException);
  });

  it('delegates to core use case with coach team id', async () => {
    const coach = new CoachProfile();
    coach.id = 'coach-id';
    const team = new Team();
    team.id = 'team-id';
    coachProfileRepositoryMock.findByUserId.mockResolvedValue(coach);
    teamRepositoryMock.findByCoachId.mockResolvedValue(team);
    createTeamRegistrationUseCaseMock.execute.mockResolvedValue({
      id: 'registration-id',
      teamId: 'team-id',
      tournamentId: 'tournament-id',
      status: RegistrationStatus.PENDING,
    });

    const result = await useCase.executeByUserId('user-id', 'tournament-id');

    expect(createTeamRegistrationUseCaseMock.execute).toHaveBeenCalledWith(
      'team-id',
      'tournament-id',
    );
    expect(result.id).toBe('registration-id');
  });
});
