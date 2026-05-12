import { NotFoundException } from '@nestjs/common';
import { TeamRepository } from '../repositories/team.repository';
import { GetMyTeamByCoachProfileIdUseCase } from './get-my-team-by-coach-profile-id.usecase';
import { GetTeamWithRosterUseCase } from './get-team-with-roster.usecase';

describe('GetMyTeamByCoachProfileIdUseCase', () => {
  const coachId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
  const teamId = 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';

  let useCase: GetMyTeamByCoachProfileIdUseCase;
  let teamRepository: { findByCoachId: jest.Mock };
  let getTeamWithRosterUseCase: { execute: jest.Mock };

  beforeEach(() => {
    teamRepository = { findByCoachId: jest.fn() };
    getTeamWithRosterUseCase = { execute: jest.fn() };
    useCase = new GetMyTeamByCoachProfileIdUseCase(
      teamRepository as unknown as TeamRepository,
      getTeamWithRosterUseCase as unknown as GetTeamWithRosterUseCase,
    );
  });

  it('throws when coach has no team', async () => {
    teamRepository.findByCoachId.mockResolvedValue(null);

    await expect(useCase.execute(coachId)).rejects.toThrow(NotFoundException);
    await expect(useCase.execute(coachId)).rejects.toThrow(
      'No team found for this coach',
    );
    expect(getTeamWithRosterUseCase.execute).not.toHaveBeenCalled();
  });

  it('delegates to GetTeamWithRosterUseCase when team exists', async () => {
    teamRepository.findByCoachId.mockResolvedValue({ id: teamId });
    const roster = { id: teamId, name: 'T1', players: [] };
    getTeamWithRosterUseCase.execute.mockResolvedValue(roster);

    const result = await useCase.execute(coachId);

    expect(teamRepository.findByCoachId).toHaveBeenCalledWith(coachId);
    expect(getTeamWithRosterUseCase.execute).toHaveBeenCalledWith(teamId);
    expect(result).toBe(roster);
  });
});
