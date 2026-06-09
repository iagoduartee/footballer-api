import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { MatchEvaluation } from '../entities/match-evaluation.entity';
import { MatchEvaluationRepository } from './match-evaluation.repository';

@Injectable()
export class TypeOrmMatchEvaluationRepository
  implements MatchEvaluationRepository
{
  private readonly repository: Repository<MatchEvaluation>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(MatchEvaluation);
  }

  async findById(id: string): Promise<MatchEvaluation | null> {
    return this.repository.findOne({
      where: { id },
      relations: [
        'coach',
        'match',
        'match.tournament',
        'match.teamA',
        'match.teamA.coach',
        'match.teamA.coach.user',
        'match.teamB',
        'match.teamB.coach',
        'match.teamB.coach.user',
      ],
    });
  }

  async create(
    evaluation: MatchEvaluation,
    options?: RepositoryOptions,
  ): Promise<MatchEvaluation> {
    return getTypeOrmRepository(this.dataSource, MatchEvaluation, options).save(
      evaluation,
    );
  }

  async createMany(
    evaluations: MatchEvaluation[],
    options?: RepositoryOptions,
  ): Promise<MatchEvaluation[]> {
    if (evaluations.length === 0) {
      return [];
    }
    return getTypeOrmRepository(this.dataSource, MatchEvaluation, options).save(
      evaluations,
    );
  }

  async findByMatchId(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<MatchEvaluation[]> {
    return getTypeOrmRepository(this.dataSource, MatchEvaluation, options).find({
      where: { match: { id: matchId } },
      relations: ['match', 'coach'],
    });
  }

  async findByMatchIdAndCoachProfileId(
    matchId: string,
    coachProfileId: string,
  ): Promise<MatchEvaluation | null> {
    return this.repository.findOne({
      where: {
        match: { id: matchId },
        coach: { id: coachProfileId },
      },
      relations: ['match', 'coach'],
    });
  }

  async save(evaluation: MatchEvaluation): Promise<MatchEvaluation> {
    return this.repository.save(evaluation);
  }

  async findAllByCoachProfileId(
    coachProfileId: string,
  ): Promise<MatchEvaluation[]> {
    return this.repository.find({
      where: { coach: { id: coachProfileId } },
      relations: [
        'match',
        'match.tournament',
        'match.teamA',
        'match.teamA.coach',
        'match.teamA.coach.user',
        'match.teamB',
        'match.teamB.coach',
        'match.teamB.coach.user',
      ],
      order: {
        match: { matchDate: 'DESC' },
        createdAt: 'DESC',
      },
    });
  }
}
