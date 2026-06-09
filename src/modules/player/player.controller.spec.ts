import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { PlayerPosition } from './enums/player-position.enum';
import { PlayerController } from './player.controller';
import { PlayerService } from './player.service';

describe('PlayerController', () => {
  let controller: PlayerController;
  let playerService: {
    getMyPlayerProfileByUserId: jest.Mock;
    getPublicPlayerProfile: jest.Mock;
    discoverPlayerProfiles: jest.Mock;
  };

  const userId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
  const playerProfileId = 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlayerController],
      providers: [
        {
          provide: JwtService,
          useValue: { verify: jest.fn() },
        },
        {
          provide: PlayerService,
          useValue: {
            createPlayerProfile: jest.fn(),
            findPlayerProfileByUserId: jest.fn(),
            getPlayerHome: jest.fn(),
            getPlayerHomeByUserId: jest.fn(),
            getMyPlayerProfile: jest.fn(),
            getMyPlayerProfileByUserId: jest.fn().mockResolvedValue({
              player: { id: playerProfileId },
              team: null,
              stats: {
                matchesPlayed: 0,
                totalGoals: 0,
                totalAssists: 0,
                averageRating: null,
                bestRating: null,
              },
              recentMatches: [],
              achievementTotals: [],
            }),
            discoverPlayerProfiles: jest.fn().mockResolvedValue({
              total: 0,
              players: [],
            }),
            getPublicPlayerProfile: jest.fn().mockResolvedValue({
              player: { id: playerProfileId },
              team: null,
              stats: {
                matchesPlayed: 0,
                totalGoals: 0,
                totalAssists: 0,
                averageRating: null,
                bestRating: null,
              },
              recentMatches: [],
              coachEvaluationAverages: null,
              achievementTotals: [],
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

  it('getMyPlayerProfile uses authenticated user id and delegates to service', async () => {
    await controller.getMyPlayerProfile(userId);
    expect(playerService.getMyPlayerProfileByUserId).toHaveBeenCalledWith(
      userId,
    );
  });

  it('getPublicPlayerProfile delegates to service with player id', async () => {
    await controller.getPublicPlayerProfile(playerProfileId);
    expect(playerService.getPublicPlayerProfile).toHaveBeenCalledWith(
      playerProfileId,
      undefined,
    );
  });

  it('getPublicPlayerProfile forwards authenticated user id when present', async () => {
    await controller.getPublicPlayerProfile(playerProfileId, userId);
    expect(playerService.getPublicPlayerProfile).toHaveBeenCalledWith(
      playerProfileId,
      userId,
    );
  });

  it('discoverPlayerProfiles delegates to service with query', async () => {
    const query = {
      position: [PlayerPosition.PIVO, PlayerPosition.GOLEIRO],
      minRating: 6.5,
    };
    await controller.discoverPlayerProfiles(query);
    expect(playerService.discoverPlayerProfiles).toHaveBeenCalledWith(query);
  });
});
