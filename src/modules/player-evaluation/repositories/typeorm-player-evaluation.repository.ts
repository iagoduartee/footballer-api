import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { PlayerEvaluation } from '../entities/player-evaluation.entity';
import { PlayerEvaluationRepository } from './player-evaluation.repository';

@Injectable()
export class TypeOrmPlayerEvaluationRepository
  implements PlayerEvaluationRepository
{
  private readonly repository: Repository<PlayerEvaluation>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(PlayerEvaluation);
  }

  async findById(id: string): Promise<PlayerEvaluation | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['match', 'player', 'player.user', 'coach', 'coach.user', 'team'],
    });
  }

  async create(evaluation: PlayerEvaluation): Promise<PlayerEvaluation> {
    return this.repository.save(evaluation);
  }

  async save(evaluation: PlayerEvaluation): Promise<PlayerEvaluation> {
    return this.repository.save(evaluation);
  }

  async saveMany(evaluations: PlayerEvaluation[]): Promise<PlayerEvaluation[]> {
    return this.repository.save(evaluations);
  }

  async findByMatchIdAndCoachId(
    matchId: string,
    coachId: string,
  ): Promise<PlayerEvaluation[]> {
    return this.repository.find({
      where: {
        match: { id: matchId },
        coach: { id: coachId },
      },
      relations: ['player'],
    });
  }

  async findByMatchIdCoachIdAndPlayerId(
    matchId: string,
    coachId: string,
    playerId: string,
  ): Promise<PlayerEvaluation | null> {
    return this.repository.findOne({
      where: {
        match: { id: matchId },
        coach: { id: coachId },
        player: { id: playerId },
      },
    });
  }

  async findByCoachIdAndPlayerIdAndTeamId(
    coachId: string,
    playerId: string,
    teamId: string,
  ): Promise<PlayerEvaluation[]> {
    return this.repository.find({
      where: {
        coach: { id: coachId },
        player: { id: playerId },
        team: { id: teamId },
      },
    });
  }

  async findByCoachIdAndTeamId(
    coachId: string,
    teamId: string,
  ): Promise<PlayerEvaluation[]> {
    return this.repository.find({
      where: {
        coach: { id: coachId },
        team: { id: teamId },
      },
    });
  }
}
