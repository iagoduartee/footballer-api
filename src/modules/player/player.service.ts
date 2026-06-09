import { Injectable } from '@nestjs/common';
import { CreatePlayerProfileDto } from './dto/create-player-profile.dto';
import { PlayerHomeDto } from './dto/player-home.dto';
import { PlayerMeProfileDto } from './dto/player-me-profile.dto';
import { PlayerPublicProfileDto } from './dto/player-public-profile.dto';
import { PlayerProfileDetailDto } from './dto/player-profile-detail.dto';
import { DiscoverPlayerProfilesQueryDto } from './dto/discover-player-profiles-query.dto';
import { DiscoverPlayersResponseDto } from './dto/discover-players-response.dto';
import { PlayerProfileSearchResultDto } from './dto/player-profile-search-result.dto';
import { CreatePlayerProfileUseCase } from './use-cases/create-player-profile.usecase';
import { DiscoverPlayerProfilesUseCase } from './use-cases/discover-player-profiles.usecase';
import { FindPlayerProfileByUserIdUseCase } from './use-cases/find-player-profile-by-user-id.usecase';
import { GetPlayerHomeUseCase } from './use-cases/get-player-home.usecase';
import { GetMyPlayerProfileUseCase } from './use-cases/get-my-player-profile.usecase';
import { GetPublicPlayerProfileUseCase } from './use-cases/get-public-player-profile.usecase';
import { ListPlayerMatchHistoryQueryDto } from './dto/list-player-match-history-query.dto';
import { ListPlayerMatchHistoryResponseDto } from './dto/list-player-match-history-response.dto';
import { ListPlayerFeedQueryDto } from './dto/list-player-feed-query.dto';
import { ListFeedResponseDto } from '../feed/dto/feed-item.dto';
import { ListPlayerMatchHistoryUseCase } from './use-cases/list-player-match-history.usecase';
import { ListPlayerFeedItemsUseCase } from './use-cases/list-player-feed-items.usecase';
import { SearchPlayerProfilesByNameUseCase } from './use-cases/search-player-profiles-by-name.usecase';

@Injectable()
export class PlayerService {
  constructor(
    private readonly createPlayerProfileUseCase: CreatePlayerProfileUseCase,
    private readonly findPlayerProfileByUserIdUseCase: FindPlayerProfileByUserIdUseCase,
    private readonly getPlayerHomeUseCase: GetPlayerHomeUseCase,
    private readonly getMyPlayerProfileUseCase: GetMyPlayerProfileUseCase,
    private readonly getPublicPlayerProfileUseCase: GetPublicPlayerProfileUseCase,
    private readonly searchPlayerProfilesByNameUseCase: SearchPlayerProfilesByNameUseCase,
    private readonly discoverPlayerProfilesUseCase: DiscoverPlayerProfilesUseCase,
    private readonly listPlayerMatchHistoryUseCase: ListPlayerMatchHistoryUseCase,
    private readonly listPlayerFeedItemsUseCase: ListPlayerFeedItemsUseCase,
  ) {}

  async createPlayerProfile(
    userId: string,
    input: CreatePlayerProfileDto,
  ): Promise<PlayerProfileDetailDto> {
    return this.createPlayerProfileUseCase.execute(userId, input);
  }

  async findPlayerProfileByUserId(
    userId: string,
  ): Promise<PlayerProfileDetailDto> {
    return this.findPlayerProfileByUserIdUseCase.execute(userId);
  }

  async getPlayerHome(playerProfileId: string): Promise<PlayerHomeDto> {
    return this.getPlayerHomeUseCase.execute(playerProfileId);
  }

  async getPlayerHomeByUserId(userId: string): Promise<PlayerHomeDto> {
    return this.getPlayerHomeUseCase.executeByUserId(userId);
  }

  async getMyPlayerProfile(playerProfileId: string): Promise<PlayerMeProfileDto> {
    return this.getMyPlayerProfileUseCase.execute(playerProfileId);
  }

  async getMyPlayerProfileByUserId(
    userId: string,
  ): Promise<PlayerMeProfileDto> {
    return this.getMyPlayerProfileUseCase.executeByUserId(userId);
  }

  async getPublicPlayerProfile(
    playerProfileId: string,
    viewerUserId?: string,
  ): Promise<PlayerPublicProfileDto> {
    return this.getPublicPlayerProfileUseCase.execute(
      playerProfileId,
      viewerUserId,
    );
  }

  async searchPlayerProfilesByName(
    query: string,
  ): Promise<PlayerProfileSearchResultDto[]> {
    return this.searchPlayerProfilesByNameUseCase.execute(query);
  }

  async discoverPlayerProfiles(
    query: DiscoverPlayerProfilesQueryDto,
  ): Promise<DiscoverPlayersResponseDto> {
    return this.discoverPlayerProfilesUseCase.execute(query);
  }

  async listMyPlayerMatchHistory(
    userId: string,
    query: ListPlayerMatchHistoryQueryDto,
  ): Promise<ListPlayerMatchHistoryResponseDto> {
    return this.listPlayerMatchHistoryUseCase.executeByUserId(userId, query);
  }

  async listPublicPlayerMatchHistory(
    playerProfileId: string,
    query: ListPlayerMatchHistoryQueryDto,
  ): Promise<ListPlayerMatchHistoryResponseDto> {
    return this.listPlayerMatchHistoryUseCase.execute(playerProfileId, query);
  }

  async listPublicPlayerFeed(
    playerProfileId: string,
    query: ListPlayerFeedQueryDto,
  ): Promise<ListFeedResponseDto> {
    return this.listPlayerFeedItemsUseCase.execute(playerProfileId, query);
  }
}

