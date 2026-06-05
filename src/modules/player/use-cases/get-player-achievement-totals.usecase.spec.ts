import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';
import { PlayerAchievementRepository } from '../../player-achievement/repositories/player-achievement.repository';
import { GetPlayerAchievementTotalsUseCase } from './get-player-achievement-totals.usecase';

describe('GetPlayerAchievementTotalsUseCase', () => {
  let useCase: GetPlayerAchievementTotalsUseCase;

  const playerAchievementRepositoryMock = {
    countByPlayerIdGroupByType: jest.fn(),
  };
  const playerAchievementRepository =
    playerAchievementRepositoryMock as unknown as PlayerAchievementRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetPlayerAchievementTotalsUseCase(playerAchievementRepository);
  });

  it('returns empty array when player has no achievements', async () => {
    playerAchievementRepositoryMock.countByPlayerIdGroupByType.mockResolvedValue(
      [],
    );

    const result = await useCase.execute('player-id');

    expect(result).toEqual([]);
    expect(
      playerAchievementRepositoryMock.countByPlayerIdGroupByType,
    ).toHaveBeenCalledWith('player-id');
  });

  it('maps repository rows to achievement total dtos', async () => {
    playerAchievementRepositoryMock.countByPlayerIdGroupByType.mockResolvedValue(
      [
        { achievementType: PlayerAchievementType.MATCH_MVP, count: 3 },
        { achievementType: PlayerAchievementType.MATCH_WINNER, count: 12 },
      ],
    );

    const result = await useCase.execute('player-id');

    expect(result).toEqual([
      { achievementType: PlayerAchievementType.MATCH_MVP, count: 3 },
      { achievementType: PlayerAchievementType.MATCH_WINNER, count: 12 },
    ]);
  });
});
