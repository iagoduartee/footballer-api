import { Injectable } from '@nestjs/common';
import { PlayerEvaluation } from './entities/player-evaluation.entity';
import { PlayerEvaluationRepository } from './repositories/player-evaluation.repository';

@Injectable()
export class PlayerEvaluationService {
  constructor(
    private readonly playerEvaluationRepository: PlayerEvaluationRepository,
  ) {}

  async findById(id: string): Promise<PlayerEvaluation | null> {
    return this.playerEvaluationRepository.findById(id);
  }
}
