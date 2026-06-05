import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UserDefaultRole } from '../../user/enums/user-default-role.enum';
import { UserRepository } from '../../user/repositories/user.repository';
import { CompetitionOrganizerRepository } from '../repositories/competition-organizer.repository';
import { CreateCompetitionOrganizerUseCase } from './create-competition-organizer.usecase';

describe('CreateCompetitionOrganizerUseCase', () => {
  let useCase: CreateCompetitionOrganizerUseCase;

  const competitionOrganizerRepositoryMock = {
    create: jest.fn(),
    findByOwnerUserId: jest.fn(),
  };
  const competitionOrganizerRepository =
    competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository;

  const userRepositoryMock = {
    findById: jest.fn(),
    setDefaultRoleIfMissing: jest.fn(),
  };
  const userRepository = userRepositoryMock as unknown as UserRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreateCompetitionOrganizerUseCase(
      competitionOrganizerRepository,
      userRepository,
    );
  });

  it('throws not found when owner user does not exist', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(null);
    userRepositoryMock.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('user-id', { name: 'Organizer' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws bad request when owner already has an organizer', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue({
      id: 'organizer-id',
    });

    await expect(
      useCase.execute('user-id', { name: 'Organizer' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates a competition organizer', async () => {
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(null);
    userRepositoryMock.findById.mockResolvedValue({ id: 'user-id' });
    userRepositoryMock.setDefaultRoleIfMissing.mockResolvedValue({
      id: 'user-id',
    });
    competitionOrganizerRepositoryMock.create.mockImplementation((organizer) =>
      Promise.resolve({ ...organizer, id: 'organizer-id' }),
    );

    const result = await useCase.execute('user-id', { name: 'Organizer' });

    expect(result).toEqual({
      id: 'organizer-id',
      name: 'Organizer',
      ownerUserId: 'user-id',
    });
    expect(competitionOrganizerRepositoryMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Organizer',
        owner: { id: 'user-id' },
      }),
    );
    expect(userRepositoryMock.setDefaultRoleIfMissing).toHaveBeenCalledWith(
      'user-id',
      UserDefaultRole.COMPETITION_ORGANIZER,
    );
  });
});
