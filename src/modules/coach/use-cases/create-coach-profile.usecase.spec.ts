import { BadRequestException, NotFoundException } from '@nestjs/common';
import { User } from '../../user/entities/user.entity';
import { UserDefaultRole } from '../../user/enums/user-default-role.enum';
import { UserRepository } from '../../user/repositories/user.repository';
import { CoachProfileRepository } from '../repositories/coach-profile.repository';
import { CreateCoachProfileUseCase } from './create-coach-profile.usecase';

describe('CreateCoachProfileUseCase', () => {
  let useCase: CreateCoachProfileUseCase;

  const coachProfileRepositoryMock = {
    create: jest.fn(),
    findByUserId: jest.fn(),
  };
  const coachProfileRepository =
    coachProfileRepositoryMock as unknown as CoachProfileRepository;

  const userRepositoryMock = {
    findById: jest.fn(),
    setDefaultRoleIfMissing: jest.fn(),
  };
  const userRepository = userRepositoryMock as unknown as UserRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreateCoachProfileUseCase(
      coachProfileRepository,
      userRepository,
    );
  });

  it('throws bad request when user already has a coach profile', async () => {
    coachProfileRepositoryMock.findByUserId.mockResolvedValue({
      id: 'coach-profile-id',
    });

    await expect(useCase.execute('user-id', {})).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws not found when user does not exist', async () => {
    coachProfileRepositoryMock.findByUserId.mockResolvedValue(null);
    userRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('user-id', {})).rejects.toThrow(
      NotFoundException,
    );
  });

  it('sets coach as default role when creating the first coach profile', async () => {
    const user = createUser(null);
    const userWithDefaultRole = createUser(UserDefaultRole.COACH);
    coachProfileRepositoryMock.findByUserId.mockResolvedValue(null);
    userRepositoryMock.findById.mockResolvedValue(user);
    userRepositoryMock.setDefaultRoleIfMissing.mockResolvedValue(
      userWithDefaultRole,
    );
    coachProfileRepositoryMock.create.mockImplementation((profile) =>
      Promise.resolve({ ...profile, id: 'coach-profile-id' }),
    );

    const result = await useCase.execute('user-id', {
      licenseLevel: 'A',
    });

    expect(result.user.defaultRole).toBe(UserDefaultRole.COACH);
    expect(userRepositoryMock.setDefaultRoleIfMissing).toHaveBeenCalledWith(
      'user-id',
      UserDefaultRole.COACH,
    );
  });
});

function createUser(defaultRole: UserDefaultRole | null): User {
  return {
    id: 'user-id',
    name: 'User',
    email: 'user@test.com',
    username: null,
    birthdate: new Date('2000-01-01T00:00:00.000Z'),
    password: 'hashed-password',
    defaultRole,
    createdAt: null,
    playerProfile: null,
    coachProfile: null,
  } as User;
}
