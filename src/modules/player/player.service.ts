import { Injectable } from '@nestjs/common';
import { CreatePlayerProfileDto } from './dto/create-player-profile.dto';
import { PlayerHomeDto } from './dto/player-home.dto';
import { PlayerMeProfileDto } from './dto/player-me-profile.dto';
import { PlayerProfileDetailDto } from './dto/player-profile-detail.dto';
import { PlayerProfileSearchResultDto } from './dto/player-profile-search-result.dto';
import { CreatePlayerProfileUseCase } from './use-cases/create-player-profile.usecase';
import { FindPlayerProfileByUserIdUseCase } from './use-cases/find-player-profile-by-user-id.usecase';
import { GetPlayerHomeUseCase } from './use-cases/get-player-home.usecase';
import { GetMyPlayerProfileUseCase } from './use-cases/get-my-player-profile.usecase';
import { SearchPlayerProfilesByNameUseCase } from './use-cases/search-player-profiles-by-name.usecase';

@Injectable()
export class PlayerService {
  constructor(
    private readonly createPlayerProfileUseCase: CreatePlayerProfileUseCase,
    private readonly findPlayerProfileByUserIdUseCase: FindPlayerProfileByUserIdUseCase,
    private readonly getPlayerHomeUseCase: GetPlayerHomeUseCase,
    private readonly getMyPlayerProfileUseCase: GetMyPlayerProfileUseCase,
    private readonly searchPlayerProfilesByNameUseCase: SearchPlayerProfilesByNameUseCase,
  ) {}

  async createPlayerProfile(
    input: CreatePlayerProfileDto,
  ): Promise<PlayerProfileDetailDto> {
    return this.createPlayerProfileUseCase.execute(input);
  }

  async findPlayerProfileByUserId(
    userId: string,
  ): Promise<PlayerProfileDetailDto> {
    return this.findPlayerProfileByUserIdUseCase.execute(userId);
  }

  async getPlayerHome(playerProfileId: string): Promise<PlayerHomeDto> {
    return this.getPlayerHomeUseCase.execute(playerProfileId);
  }

  async getMyPlayerProfile(playerProfileId: string): Promise<PlayerMeProfileDto> {
    return this.getMyPlayerProfileUseCase.execute(playerProfileId);
  }

  async searchPlayerProfilesByName(
    query: string,
  ): Promise<PlayerProfileSearchResultDto[]> {
    return this.searchPlayerProfilesByNameUseCase.execute(query);
  }
}

