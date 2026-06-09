import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { NormalizeBracketQueryInterceptor } from '../../common/http/normalize-bracket-query.interceptor';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { OptionalCurrentUserId } from '../../common/auth/optional-current-user-id.decorator';
import { OptionalJwtAuthGuard } from '../../common/auth/optional-jwt-auth.guard';
import { CreatePlayerProfileDto } from './dto/create-player-profile.dto';
import { PlayerHomeDto } from './dto/player-home.dto';
import { PlayerMeProfileDto } from './dto/player-me-profile.dto';
import { PlayerPublicProfileDto } from './dto/player-public-profile.dto';
import { PlayerProfileDetailDto } from './dto/player-profile-detail.dto';
import { DiscoverPlayerProfilesQueryDto } from './dto/discover-player-profiles-query.dto';
import { DiscoverPlayersResponseDto } from './dto/discover-players-response.dto';
import { PlayerProfileSearchResultDto } from './dto/player-profile-search-result.dto';
import { ListPlayerMatchHistoryQueryDto } from './dto/list-player-match-history-query.dto';
import { ListPlayerMatchHistoryResponseDto } from './dto/list-player-match-history-response.dto';
import { ListPlayerFeedQueryDto } from './dto/list-player-feed-query.dto';
import { ListFeedResponseDto } from '../feed/dto/feed-item.dto';
import { SearchPlayerProfilesQueryDto } from './dto/search-player-profiles-query.dto';
import { PlayerService } from './player.service';

@Controller('players')
export class PlayerController {
  constructor(private readonly playerService: PlayerService) {}

  @Post('profiles')
  @UseGuards(JwtAuthGuard)
  async createPlayerProfile(
    @CurrentUserId() userId: string,
    @Body() body: CreatePlayerProfileDto,
  ): Promise<PlayerProfileDetailDto> {
    return this.playerService.createPlayerProfile(userId, body);
  }

  @Get('me/home')
  @UseGuards(JwtAuthGuard)
  async getPlayerHome(
    @CurrentUserId() userId: string,
  ): Promise<PlayerHomeDto> {
    return this.playerService.getPlayerHomeByUserId(userId);
  }

  @Get('me/profile')
  @UseGuards(JwtAuthGuard)
  async getMyPlayerProfile(
    @CurrentUserId() userId: string,
  ): Promise<PlayerMeProfileDto> {
    return this.playerService.getMyPlayerProfileByUserId(userId);
  }

  @Get('me/match-history')
  @UseGuards(JwtAuthGuard)
  async listMyPlayerMatchHistory(
    @CurrentUserId() userId: string,
    @Query() query: ListPlayerMatchHistoryQueryDto,
  ): Promise<ListPlayerMatchHistoryResponseDto> {
    return this.playerService.listMyPlayerMatchHistory(userId, query);
  }

  @Get('discover')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(NormalizeBracketQueryInterceptor)
  async discoverPlayerProfiles(
    @Query() query: DiscoverPlayerProfilesQueryDto,
  ): Promise<DiscoverPlayersResponseDto> {
    return this.playerService.discoverPlayerProfiles(query);
  }

  @Get('profiles/search')
  async searchPlayerProfilesByName(
    @Query() query: SearchPlayerProfilesQueryDto,
  ): Promise<PlayerProfileSearchResultDto[]> {
    return this.playerService.searchPlayerProfilesByName(query.q);
  }

  @Get('profiles/user/:userId')
  async getPlayerProfileByUserId(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<PlayerProfileDetailDto> {
    return this.playerService.findPlayerProfileByUserId(userId);
  }

  @Get('profiles/:playerId/match-history')
  async listPublicPlayerMatchHistory(
    @Param('playerId', ParseUUIDPipe) playerId: string,
    @Query() query: ListPlayerMatchHistoryQueryDto,
  ): Promise<ListPlayerMatchHistoryResponseDto> {
    return this.playerService.listPublicPlayerMatchHistory(playerId, query);
  }

  @Get('profiles/:playerId/feed')
  async listPublicPlayerFeed(
    @Param('playerId', ParseUUIDPipe) playerId: string,
    @Query() query: ListPlayerFeedQueryDto,
  ): Promise<ListFeedResponseDto> {
    return this.playerService.listPublicPlayerFeed(playerId, query);
  }

  @Get('profiles/:playerId/public')
  @UseGuards(OptionalJwtAuthGuard)
  async getPublicPlayerProfile(
    @Param('playerId', ParseUUIDPipe) playerId: string,
    @OptionalCurrentUserId() userId?: string,
  ): Promise<PlayerPublicProfileDto> {
    return this.playerService.getPublicPlayerProfile(playerId, userId);
  }
}
