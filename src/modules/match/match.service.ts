import { Injectable } from '@nestjs/common';
import { MatchDetailDto } from './dto/match-detail.dto';
import { FindMatchByIdUseCase } from './use-cases/find-match-by-id.usecase';

@Injectable()
export class MatchService {
  constructor(private readonly findMatchByIdUseCase: FindMatchByIdUseCase) {}

  async findById(id: string): Promise<MatchDetailDto> {
    return this.findMatchByIdUseCase.execute(id);
  }
}
