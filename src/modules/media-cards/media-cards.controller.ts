import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { PostMatchExperienceDto } from '../post-match/dto/post-match-experience.dto';
import { MediaCardTeamPerformanceDto } from './dto/media-card-team-performance.dto';
import { MediaCardTeamSummaryDto } from './dto/media-card-team-performance.dto';
import { MediaCardsService } from './media-cards.service';

@Controller('players/me/media-cards')
@UseGuards(JwtAuthGuard)
export class MediaCardsController {
  constructor(private readonly mediaCardsService: MediaCardsService) {}

  @Get('last-match')
  async getLastMatch(
    @CurrentUserId() userId: string,
  ): Promise<PostMatchExperienceDto | null> {
    return this.mediaCardsService.getLatestPostMatchByUserId(userId);
  }

  @Get('teams')
  async listTeams(
    @CurrentUserId() userId: string,
  ): Promise<MediaCardTeamSummaryDto[]> {
    return this.mediaCardsService.listTeamsByUserId(userId);
  }

  @Get('teams/:teamId')
  async getTeamPerformance(
    @CurrentUserId() userId: string,
    @Param('teamId', ParseUUIDPipe) teamId: string,
  ): Promise<MediaCardTeamPerformanceDto> {
    return this.mediaCardsService.getTeamPerformanceByUserId(userId, teamId);
  }
}
