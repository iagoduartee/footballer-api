import { Controller, Get, Query, UseInterceptors } from '@nestjs/common';
import { NormalizeBracketQueryInterceptor } from '../../common/http/normalize-bracket-query.interceptor';
import { GlobalSearchQueryDto } from './dto/global-search-query.dto';
import { GlobalSearchResponseDto } from './dto/global-search-response.dto';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @UseInterceptors(NormalizeBracketQueryInterceptor)
  async search(
    @Query() query: GlobalSearchQueryDto,
  ): Promise<GlobalSearchResponseDto> {
    return this.searchService.search(query);
  }
}
