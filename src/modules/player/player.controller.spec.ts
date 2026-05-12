import { Test, TestingModule } from '@nestjs/testing';
import { PlayerController } from './player.controller';
import { PlayerService } from './player.service';

describe('PlayerController', () => {
  let controller: PlayerController;
  let playerService: { getMyPlayerProfile: jest.Mock };

  const playerProfileIdHeader = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlayerController],
      providers: [
        {
          provide: PlayerService,
          useValue: {
            createPlayerProfile: jest.fn(),
            findPlayerProfileByUserId: jest.fn(),
            getPlayerHome: jest.fn(),
            getMyPlayerProfile: jest.fn().mockResolvedValue({
              player: { id: playerProfileIdHeader },
              team: null,
            }),
          },
        },
      ],
    }).compile();

    controller = module.get<PlayerController>(PlayerController);
    playerService = module.get(PlayerService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('getMyPlayerProfile uses x-player-profile-id and delegates to service', async () => {
    await controller.getMyPlayerProfile(playerProfileIdHeader);
    expect(playerService.getMyPlayerProfile).toHaveBeenCalledWith(
      playerProfileIdHeader,
    );
  });
});
