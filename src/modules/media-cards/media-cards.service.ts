import { Injectable } from '@nestjs/common';
import { PostMatchExperienceDto } from '../post-match/dto/post-match-experience.dto';
import { MediaCardTeamPerformanceDto } from './dto/media-card-team-performance.dto';
import { MediaCardTeamSummaryDto } from './dto/media-card-team-performance.dto';
import {
  GetLatestPostMatchMediaCardUseCase,
  GetPlayerTeamPerformanceMediaCardUseCase,
  ListPlayerMediaCardTeamsUseCase,
} from './use-cases/media-cards.usecases';

@Injectable()
export class MediaCardsService {
  constructor(
    private readonly getLatestPostMatchMediaCardUseCase: GetLatestPostMatchMediaCardUseCase,
    private readonly listPlayerMediaCardTeamsUseCase: ListPlayerMediaCardTeamsUseCase,
    private readonly getPlayerTeamPerformanceMediaCardUseCase: GetPlayerTeamPerformanceMediaCardUseCase,
  ) {}

  getLatestPostMatchByUserId(
    userId: string,
  ): Promise<PostMatchExperienceDto | null> {
    return this.getLatestPostMatchMediaCardUseCase.executeByUserId(userId);
  }

  listTeamsByUserId(userId: string): Promise<MediaCardTeamSummaryDto[]> {
    return this.listPlayerMediaCardTeamsUseCase.executeByUserId(userId);
  }

  getTeamPerformanceByUserId(
    userId: string,
    teamId: string,
  ): Promise<MediaCardTeamPerformanceDto> {
    return this.getPlayerTeamPerformanceMediaCardUseCase.executeByUserId(
      userId,
      teamId,
    );
  }
}
