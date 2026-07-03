import { NotFoundException } from '@nestjs/common';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { TeamRepository } from '../repositories/team.repository';
import { GetTeamWithRosterUseCase } from './get-team-with-roster.usecase';
import { UpdateTeamBrandingAsCoachUseCase } from './update-team-branding-as-coach.usecase';

describe('UpdateTeamBrandingAsCoachUseCase', () => {
  const coachProfileRepository = {
    findByUserId: jest.fn(),
  } as unknown as CoachProfileRepository;

  const teamRepository = {
    findByCoachId: jest.fn(),
    save: jest.fn(),
  } as unknown as TeamRepository;

  const getTeamWithRosterUseCase = {
    execute: jest.fn(),
  } as unknown as GetTeamWithRosterUseCase;

  let useCase: UpdateTeamBrandingAsCoachUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new UpdateTeamBrandingAsCoachUseCase(
      coachProfileRepository,
      teamRepository,
      getTeamWithRosterUseCase,
    );
  });

  it('updates branding colors for the coach team', async () => {
    const team = {
      id: 'team-1',
      primaryColor: null,
      secondaryColor: null,
      accentColor: null,
    };
    (coachProfileRepository.findByUserId as jest.Mock).mockResolvedValue({
      id: 'coach-1',
    });
    (teamRepository.findByCoachId as jest.Mock).mockResolvedValue(team);
    (teamRepository.save as jest.Mock).mockImplementation(async (value) => value);
    (getTeamWithRosterUseCase.execute as jest.Mock).mockResolvedValue({
      id: 'team-1',
      primaryColor: '#16A34A',
      secondaryColor: '#14532D',
      accentColor: '#FFFFFF',
      players: [],
    });

    const result = await useCase.executeByUserId('user-1', {
      primaryColor: '#16A34A',
      secondaryColor: '#14532D',
      accentColor: '#FFFFFF',
    });

    expect(teamRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        primaryColor: '#16A34A',
        secondaryColor: '#14532D',
        accentColor: '#FFFFFF',
      }),
    );
    expect(getTeamWithRosterUseCase.execute).toHaveBeenCalledWith('team-1');
    expect(result.primaryColor).toBe('#16A34A');
  });

  it('throws when coach profile is missing', async () => {
    (coachProfileRepository.findByUserId as jest.Mock).mockResolvedValue(null);

    await expect(
      useCase.executeByUserId('user-1', { primaryColor: '#16A34A' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
