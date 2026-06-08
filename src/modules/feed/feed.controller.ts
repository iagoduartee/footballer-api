import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { ListFeedResponseDto } from './dto/feed-item.dto';
import { ListFeedQueryDto } from './dto/list-feed-query.dto';
import { FeedService } from './feed.service';

@Controller('feed')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async listFeed(@Query() query: ListFeedQueryDto): Promise<ListFeedResponseDto> {
    return this.feedService.listFeed(query);
  }
}
