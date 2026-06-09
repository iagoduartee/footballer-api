import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { OptionalCurrentUserId } from '../../common/auth/optional-current-user-id.decorator';
import { OptionalJwtAuthGuard } from '../../common/auth/optional-jwt-auth.guard';
import { CreateTournamentMatchDto } from './dto/create-tournament-match.dto';
import { FinalizeMatchAsOrganizerDto } from './dto/finalize-match-as-organizer.dto';
import { MatchFinalizationContextDto } from './dto/match-finalization-context.dto';
import { MatchDetailDto } from './dto/match-detail.dto';
import { MatchPageDetailDto } from './dto/match-page-detail.dto';
import { MatchService } from './match.service';

@Controller('matches')
export class MatchController {
  constructor(private readonly matchService: MatchService) {}

  @Post('organizer/tournaments/:tournamentId/schedule')
  @UseGuards(JwtAuthGuard)
  async scheduleTournamentMatchAsOrganizer(
    @CurrentUserId() userId: string,
    @Param('tournamentId', ParseUUIDPipe) tournamentId: string,
    @Body() body: CreateTournamentMatchDto,
  ): Promise<MatchDetailDto> {
    return this.matchService.scheduleTournamentMatchAsOrganizer(
      userId,
      tournamentId,
      body,
    );
  }

  @Get('organizer/:matchId/finalization-context')
  @UseGuards(JwtAuthGuard)
  async getFinalizationContextAsOrganizer(
    @CurrentUserId() userId: string,
    @Param('matchId', ParseUUIDPipe) matchId: string,
  ): Promise<MatchFinalizationContextDto> {
    return this.matchService.getFinalizationContextAsOrganizer(userId, matchId);
  }

  @Post('organizer/:matchId/finalize')
  @UseGuards(JwtAuthGuard)
  async finalizeAsOrganizer(
    @CurrentUserId() userId: string,
    @Param('matchId', ParseUUIDPipe) matchId: string,
    @Body() body: FinalizeMatchAsOrganizerDto,
  ): Promise<MatchDetailDto> {
    return this.matchService.finalizeAsOrganizer(userId, matchId, body);
  }

  @Post('organizer/:matchId/cancel')
  @UseGuards(JwtAuthGuard)
  async cancelAsOrganizer(
    @CurrentUserId() userId: string,
    @Param('matchId', ParseUUIDPipe) matchId: string,
  ): Promise<MatchDetailDto> {
    return this.matchService.cancelAsOrganizer(userId, matchId);
  }

  @Get(':id/detail')
  @UseGuards(OptionalJwtAuthGuard)
  async getPageDetail(
    @Param('id', ParseUUIDPipe) id: string,
    @OptionalCurrentUserId() userId?: string,
  ): Promise<MatchPageDetailDto> {
    return this.matchService.getPageDetail(id, userId);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<MatchDetailDto> {
    return this.matchService.findById(id);
  }
}
