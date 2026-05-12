import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { requirePlayerProfileIdFromHeader } from '../../common/http/require-x-player-profile-id-header';
import { CreatePlayerProfileDto } from './dto/create-player-profile.dto';
import { PlayerHomeDto } from './dto/player-home.dto';
import { PlayerMeProfileDto } from './dto/player-me-profile.dto';
import { PlayerProfileDetailDto } from './dto/player-profile-detail.dto';
import { PlayerProfileSearchResultDto } from './dto/player-profile-search-result.dto';
import { SearchPlayerProfilesQueryDto } from './dto/search-player-profiles-query.dto';
import { PlayerService } from './player.service';

@Controller('players')
export class PlayerController {
  constructor(private readonly playerService: PlayerService) {}

  @Post('profiles')
  async createPlayerProfile(
    @Body() body: CreatePlayerProfileDto,
  ): Promise<PlayerProfileDetailDto> {
    return this.playerService.createPlayerProfile(body);
  }


  @Get('me/home')
  async getPlayerHome(
    @Headers('x-player-profile-id')
    playerProfileIdHeader: string | string[] | undefined,
  ): Promise<PlayerHomeDto> {
    const playerProfileId =
      requirePlayerProfileIdFromHeader(playerProfileIdHeader);
    return this.playerService.getPlayerHome(playerProfileId);
  }

  @Get('me/profile')
  async getMyPlayerProfile(
    @Headers('x-player-profile-id')
    playerProfileIdHeader: string | string[] | undefined,
  ): Promise<PlayerMeProfileDto> {
    const playerProfileId =
      requirePlayerProfileIdFromHeader(playerProfileIdHeader);
    return this.playerService.getMyPlayerProfile(playerProfileId);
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
}
