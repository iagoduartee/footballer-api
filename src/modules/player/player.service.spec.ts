import { Test, TestingModule } from '@nestjs/testing';
import { PlayerService } from './player.service';
import { CreatePlayerProfileUseCase } from './use-cases/create-player-profile.usecase';
import { FindPlayerProfileByUserIdUseCase } from './use-cases/find-player-profile-by-user-id.usecase';
import { GetPlayerHomeUseCase } from './use-cases/get-player-home.usecase';
import { GetMyPlayerProfileUseCase } from './use-cases/get-my-player-profile.usecase';
import { GetPublicPlayerProfileUseCase } from './use-cases/get-public-player-profile.usecase';
import { SearchPlayerProfilesByNameUseCase } from './use-cases/search-player-profiles-by-name.usecase';

describe('PlayerService', () => {
  let service: PlayerService;
  let getMyPlayerProfileUseCase: { execute: jest.Mock };
  let getPublicPlayerProfileUseCase: { execute: jest.Mock };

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
          provide: GetPublicPlayerProfileUseCase,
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
    getPublicPlayerProfileUseCase = module.get(GetPublicPlayerProfileUseCase);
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

  it('getPublicPlayerProfile forwards to use case', async () => {
    await service.getPublicPlayerProfile('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');
    expect(getPublicPlayerProfileUseCase.execute).toHaveBeenCalledWith(
      'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      undefined,
    );
  });

  it('getPublicPlayerProfile forwards viewer user id when provided', async () => {
    const viewerUserId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
    await service.getPublicPlayerProfile(
      'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      viewerUserId,
    );
    expect(getPublicPlayerProfileUseCase.execute).toHaveBeenCalledWith(
      'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      viewerUserId,
    );
  });
});
