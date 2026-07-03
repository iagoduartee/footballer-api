import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { TeamRepository } from '../repositories/team.repository';
import { CreateTeamUseCase } from './create-team.usecase';

describe('CreateTeamUseCase', () => {
  let useCase: CreateTeamUseCase;

  const teamRepository = {
    findByCoachId: jest.fn(),
    create: jest.fn(),
  } as unknown as TeamRepository;

  const coachProfileRepository = {
    findByUserId: jest.fn(),
  } as unknown as CoachProfileRepository;

  const coachUserId = 'user-id';
  const coachProfile = {
    id: 'coach-id',
    user: { id: coachUserId },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (teamRepository.findByCoachId as jest.Mock).mockResolvedValue(null);
    (coachProfileRepository.findByUserId as jest.Mock).mockResolvedValue(
      coachProfile,
    );
    useCase = new CreateTeamUseCase(teamRepository, coachProfileRepository);
  });

  it('throws when coach profile is not found', async () => {
    (coachProfileRepository.findByUserId as jest.Mock).mockResolvedValue(null);

    await expect(
      useCase.executeForCoachUser(coachUserId, { name: 'FC Porto' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws when coach already has a team', async () => {
    (teamRepository.findByCoachId as jest.Mock).mockResolvedValue({
      id: 'existing-team',
    });

    await expect(
      useCase.executeForCoachUser(coachUserId, { name: 'FC Porto' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates team with owner set to coach user when optional fields are omitted', async () => {
    (teamRepository.create as jest.Mock).mockImplementation((team) =>
      Promise.resolve({
        ...team,
        id: 'team-id',
      }),
    );

    const result = await useCase.executeForCoachUser(coachUserId, {
      name: 'FC Porto',
    });

    expect(coachProfileRepository.findByUserId).toHaveBeenCalledWith(
      coachUserId,
    );
    expect(teamRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'FC Porto',
        city: null,
        state: null,
        about: null,
        coach: coachProfile,
        owner: coachProfile.user,
      }),
    );
    expect(result).toEqual({
      id: 'team-id',
      name: 'FC Porto',
      city: null,
      state: null,
      about: null,
      coachId: 'coach-id',
      ownerUserId: coachUserId,
    });
  });

  it('creates team with optional city, state, and about', async () => {
    (teamRepository.create as jest.Mock).mockImplementation((team) =>
      Promise.resolve({
        ...team,
        id: 'team-id',
      }),
    );

    const result = await useCase.executeForCoachUser(coachUserId, {
      name: 'FC Porto',
      city: 'Porto',
      state: BrazilianState.RJ,
      about: 'Clube amador fundado em 2010.',
    });

    expect(teamRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        city: 'Porto',
        state: BrazilianState.RJ,
        about: 'Clube amador fundado em 2010.',
      }),
    );
    expect(result.city).toBe('Porto');
    expect(result.state).toBe(BrazilianState.RJ);
    expect(result.about).toBe('Clube amador fundado em 2010.');
  });

  it('creates team with optional branding colors', async () => {
    (teamRepository.create as jest.Mock).mockImplementation((team) =>
      Promise.resolve({
        ...team,
        id: 'team-id',
      }),
    );

    await useCase.executeForCoachUser(coachUserId, {
      name: 'FC Porto',
      primaryColor: '#1D4ED8',
      secondaryColor: null,
      accentColor: '#FFFFFF',
    });

    expect(teamRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        primaryColor: '#1D4ED8',
        secondaryColor: null,
        accentColor: '#FFFFFF',
      }),
    );
  });
});
