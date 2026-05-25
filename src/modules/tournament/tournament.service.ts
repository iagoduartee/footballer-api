import { Injectable } from '@nestjs/common';
import { TournamentDetailDto } from './dto/tournament-detail.dto';
import { FindTournamentByIdUseCase } from './use-cases/find-tournament-by-id.usecase';

@Injectable()
export class TournamentService {
  constructor(
    private readonly findTournamentByIdUseCase: FindTournamentByIdUseCase,
  ) {}

  async findById(id: string): Promise<TournamentDetailDto> {
    return this.findTournamentByIdUseCase.execute(id);
  }
}
