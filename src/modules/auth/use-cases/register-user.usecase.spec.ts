import { JwtService } from '@nestjs/jwt';
import { PublicUserDto } from '../../user/dto/public-user.dto';
import { UserService } from '../../user/user.service';
import { GetUserLinkedProfilesUseCase } from './get-user-linked-profiles.usecase';
import { RegisterUserUseCase } from './register-user.usecase';

describe('RegisterUserUseCase', () => {
  let useCase: RegisterUserUseCase;

  const userServiceMock = {
    createUser: jest.fn(),
  };
  const userService = userServiceMock as unknown as UserService;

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
    useCase = new RegisterUserUseCase(
      userService,
      jwtService,
      getUserLinkedProfilesUseCase,
    );
    getUserLinkedProfilesUseCaseMock.execute.mockResolvedValue(emptyProfiles);
  });

  it('creates user and returns access token with empty profiles', async () => {
    const user = createPublicUser();
    userServiceMock.createUser.mockResolvedValue(user);
    jwtServiceMock.signAsync.mockResolvedValue('access-token');

    const result = await useCase.execute({
      name: 'User',
      email: 'user@test.com',
      password: 'password123',
      birthdate: '2000-01-01',
    });

    expect(result).toEqual({
      accessToken: 'access-token',
      user,
      profiles: emptyProfiles,
    });
    expect(getUserLinkedProfilesUseCaseMock.execute).toHaveBeenCalledWith(
      'user-id',
    );
    expect(jwtServiceMock.signAsync).toHaveBeenCalledWith({
      sub: 'user-id',
      email: 'user@test.com',
    });
  });
});

function createPublicUser(): PublicUserDto {
  return {
    id: 'user-id',
    name: 'User',
    email: 'user@test.com',
    username: null,
    defaultRole: null,
    birthdate: '2000-01-01',
    createdAt: null,
    city: null,
    state: null,
    about: null,
  };
}
