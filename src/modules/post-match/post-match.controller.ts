import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { PostMatchExperienceDto } from './dto/post-match-experience.dto';
import { PostMatchService } from './post-match.service';

@Controller('post-match')
export class PostMatchController {
  constructor(private readonly postMatchService: PostMatchService) {}

  @Get('pending')
  @UseGuards(JwtAuthGuard)
  async getPending(
    @CurrentUserId() userId: string,
  ): Promise<PostMatchExperienceDto | null> {
    return this.postMatchService.getPendingByUserId(userId);
  }

  @Post(':experienceId/seen')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  async markSeen(
    @CurrentUserId() userId: string,
    @Param('experienceId', ParseUUIDPipe) experienceId: string,
  ): Promise<void> {
    await this.postMatchService.markSeenByUserId(userId, experienceId);
  }
}
