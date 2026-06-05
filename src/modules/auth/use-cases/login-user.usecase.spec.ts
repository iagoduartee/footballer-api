import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PasswordHasherService } from '../../../common/auth/password-hasher.service';
import { User } from '../../user/entities/user.entity';
import { UserDefaultRole } from '../../user/enums/user-default-role.enum';
import { UserRepository } from '../../user/repositories/user.repository';
import { GetUserLinkedProfilesUseCase } from './get-user-linked-profiles.usecase';
import { LoginUserUseCase } from './login-user.usecase';

describe('LoginUserUseCase', () => {
  let useCase: LoginUserUseCase;

  const userRepositoryMock = {
    findByEmail: jest.fn(),
  };
  const userRepository = userRepositoryMock as unknown as UserRepository;

  const passwordHasherServiceMock = {
    compare: jest.fn(),
  };
  const passwordHasherService =
    passwordHasherServiceMock as unknown as PasswordHasherService;

  const jwtServiceMock = {
    signAsync: jest.fn(),
  };
  const jwtService = jwtServiceMock as unknown as JwtService;

  const getUserLinkedProfilesUseCaseMock = {
    execute: jest.fn(),
  };
  const getUserLinkedProfilesUseCase =
    getUserLinkedProfilesUseCaseMock as unknown as GetUserLinkedProfilesUseCase;

  const emptyProfiles = {
    player: null,
    coach: null,
    competitionOrganizer: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new LoginUserUseCase(
      userRepository,
      passwordHasherService,
      jwtService,
      getUserLinkedProfilesUseCase,
    );
    getUserLinkedProfilesUseCaseMock.execute.mockResolvedValue(emptyProfiles);
  });

  it('returns access token, public user and linked profiles when password is valid', async () => {
    const user = createUser();
    const profiles = {
      player: {
        id: 'player-id',
        position: 'FW',
        foot: 'RIGHT',
        height: 180,
        isAvailableForOffers: true,
      },
      coach: null,
      competitionOrganizer: null,
    };
    userRepositoryMock.findByEmail.mockResolvedValue(user);
    passwordHasherServiceMock.compare.mockResolvedValue(true);
    jwtServiceMock.signAsync.mockResolvedValue('access-token');
    getUserLinkedProfilesUseCaseMock.execute.mockResolvedValue(profiles);

    const result = await useCase.execute({
      email: 'user@test.com',
      password: 'password123',
    });

    expect(result).toEqual({
      accessToken: 'access-token',
      user: {
        id: 'user-id',
        name: 'User',
        email: 'user@test.com',
        username: null,
        defaultRole: UserDefaultRole.PLAYER,
        birthdate: '2000-01-01',
        createdAt: null,
        city: null,
        state: null,
        about: null,
      },
      profiles,
    });
    expect(getUserLinkedProfilesUseCaseMock.execute).toHaveBeenCalledWith(
      'user-id',
    );
    expect(passwordHasherServiceMock.compare).toHaveBeenCalledWith(
      'password123',
      'hashed-password',
    );
  });

  it('throws unauthorized when user is not found', async () => {
    userRepositoryMock.findByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute({ email: 'user@test.com', password: 'password123' }),
    ).rejects.toThrow(UnauthorizedException);
    expect(passwordHasherServiceMock.compare).not.toHaveBeenCalled();
    expect(getUserLinkedProfilesUseCaseMock.execute).not.toHaveBeenCalled();
  });

  it('throws unauthorized when password is invalid', async () => {
    userRepositoryMock.findByEmail.mockResolvedValue(createUser());
    passwordHasherServiceMock.compare.mockResolvedValue(false);

    await expect(
      useCase.execute({ email: 'user@test.com', password: 'password123' }),
    ).rejects.toThrow(UnauthorizedException);
    expect(getUserLinkedProfilesUseCaseMock.execute).not.toHaveBeenCalled();
  });
});

function createUser(): User {
  return {
    id: 'user-id',
    name: 'User',
    email: 'user@test.com',
    username: null,
    birthdate: new Date('2000-01-01T00:00:00.000Z'),
    password: 'hashed-password',
    defaultRole: UserDefaultRole.PLAYER,
    createdAt: null,
    city: null,
    state: null,
    about: null,
    playerProfile: null,
    coachProfile: null,
  } as User;
}
