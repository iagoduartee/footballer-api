import { BadRequestException, NotFoundException } from '@nestjs/common';
import { User } from '../../user/entities/user.entity';
import { UserDefaultRole } from '../../user/enums/user-default-role.enum';
import { UserRepository } from '../../user/repositories/user.repository';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import { CreatePlayerProfileUseCase } from './create-player-profile.usecase';

describe('CreatePlayerProfileUseCase', () => {
  let useCase: CreatePlayerProfileUseCase;

  const playerProfileRepositoryMock = {
    create: jest.fn(),
    findByUserId: jest.fn(),
  };
  const playerProfileRepository =
    playerProfileRepositoryMock as unknown as PlayerProfileRepository;

  const userRepositoryMock = {
    findById: jest.fn(),
    setDefaultRoleIfMissing: jest.fn(),
  };
  const userRepository = userRepositoryMock as unknown as UserRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreatePlayerProfileUseCase(
      playerProfileRepository,
      userRepository,
    );
  });

  it('throws bad request when user already has a player profile', async () => {
    playerProfileRepositoryMock.findByUserId.mockResolvedValue({
      id: 'player-profile-id',
    });

    await expect(useCase.execute('user-id', {})).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws not found when user does not exist', async () => {
    playerProfileRepositoryMock.findByUserId.mockResolvedValue(null);
    userRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('user-id', {})).rejects.toThrow(
      NotFoundException,
    );
  });

  it('sets player as default role when creating the first player profile', async () => {
    const user = createUser(null);
    const userWithDefaultRole = createUser(UserDefaultRole.PLAYER);
    playerProfileRepositoryMock.findByUserId.mockResolvedValue(null);
    userRepositoryMock.findById.mockResolvedValue(user);
    userRepositoryMock.setDefaultRoleIfMissing.mockResolvedValue(
      userWithDefaultRole,
    );
    playerProfileRepositoryMock.create.mockImplementation((profile) =>
      Promise.resolve({ ...profile, id: 'player-profile-id' }),
    );

    const result = await useCase.execute('user-id', {
      position: 'FW',
      foot: 'RIGHT',
      height: 180,
    });

    expect(result.user.defaultRole).toBe(UserDefaultRole.PLAYER);
    expect(userRepositoryMock.setDefaultRoleIfMissing).toHaveBeenCalledWith(
      'user-id',
      UserDefaultRole.PLAYER,
    );
  });

  it('keeps an existing default role when user already has one', async () => {
    const user = createUser(UserDefaultRole.COACH);
    playerProfileRepositoryMock.findByUserId.mockResolvedValue(null);
    userRepositoryMock.findById.mockResolvedValue(user);
    userRepositoryMock.setDefaultRoleIfMissing.mockResolvedValue(user);
    playerProfileRepositoryMock.create.mockImplementation((profile) =>
      Promise.resolve({ ...profile, id: 'player-profile-id' }),
    );

    const result = await useCase.execute('user-id', {});

    expect(result.user.defaultRole).toBe(UserDefaultRole.COACH);
    expect(userRepositoryMock.setDefaultRoleIfMissing).toHaveBeenCalledWith(
      'user-id',
      UserDefaultRole.PLAYER,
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
