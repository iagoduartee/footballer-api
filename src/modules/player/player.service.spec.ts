import { Test, TestingModule } from '@nestjs/testing';
import { PlayerService } from './player.service';
import { CreatePlayerProfileUseCase } from './use-cases/create-player-profile.usecase';
import { FindPlayerProfileByUserIdUseCase } from './use-cases/find-player-profile-by-user-id.usecase';
import { GetPlayerHomeUseCase } from './use-cases/get-player-home.usecase';
import { GetMyPlayerProfileUseCase } from './use-cases/get-my-player-profile.usecase';
import { SearchPlayerProfilesByNameUseCase } from './use-cases/search-player-profiles-by-name.usecase';

describe('PlayerService', () => {
  let service: PlayerService;
  let getMyPlayerProfileUseCase: { execute: jest.Mock };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlayerService,
        {
          provide: CreatePlayerProfileUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: FindPlayerProfileByUserIdUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetPlayerHomeUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetMyPlayerProfileUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: SearchPlayerProfilesByNameUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<PlayerService>(PlayerService);
    getMyPlayerProfileUseCase = module.get(GetMyPlayerProfileUseCase);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('getMyPlayerProfile forwards to use case', async () => {
    await service.getMyPlayerProfile('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');
    expect(getMyPlayerProfileUseCase.execute).toHaveBeenCalledWith(
      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    );
  });
});
