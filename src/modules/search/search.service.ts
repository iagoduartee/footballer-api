import { Injectable } from '@nestjs/common';
import { GlobalSearchQueryDto } from './dto/global-search-query.dto';
import { GlobalSearchResponseDto } from './dto/global-search-response.dto';
import { GlobalSearchUseCase } from './use-cases/global-search.usecase';

@Injectable()
export class SearchService {
  constructor(private readonly globalSearchUseCase: GlobalSearchUseCase) {}

  async search(query: GlobalSearchQueryDto): Promise<GlobalSearchResponseDto> {
    return this.globalSearchUseCase.execute(query);
  }
}
