import { Injectable } from '@nestjs/common';
import { DataSource, IsNull, Repository } from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { PostMatchExperience } from '../entities/post-match-experience.entity';
import { PostMatchExperienceRepository } from './post-match-experience.repository';

@Injectable()
export class TypeOrmPostMatchExperienceRepository
  implements PostMatchExperienceRepository
{
  private readonly repository: Repository<PostMatchExperience>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(PostMatchExperience);
  }

  async createMany(
    experiences: PostMatchExperience[],
    options?: RepositoryOptions,
  ): Promise<PostMatchExperience[]> {
    if (experiences.length === 0) {
      return [];
    }
    return getTypeOrmRepository(
      this.dataSource,
      PostMatchExperience,
      options,
    ).save(experiences);
  }

  async findByMatchId(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<PostMatchExperience[]> {
    return getTypeOrmRepository(
      this.dataSource,
      PostMatchExperience,
      options,
    ).find({
      where: { match: { id: matchId } },
      relations: ['player', 'match'],
    });
  }

  async findLatestUnseenByPlayerId(
    playerId: string,
  ): Promise<PostMatchExperience | null> {
    return this.repository.findOne({
      where: { player: { id: playerId }, seenAt: IsNull() },
      relations: [
        'player',
        'player.user',
        'match',
        'match.teamA',
        'match.teamB',
        'match.tournament',
      ],
      order: { createdAt: 'DESC' },
    });
  }

  async findLatestByPlayerId(
    playerId: string,
  ): Promise<PostMatchExperience | null> {
    return this.repository.findOne({
      where: { player: { id: playerId } },
      relations: [
        'player',
        'player.user',
        'match',
        'match.teamA',
        'match.teamB',
        'match.tournament',
      ],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<PostMatchExperience | null> {
    return this.repository.findOne({
      where: { id },
      relations: [
        'player',
        'player.user',
        'match',
        'match.teamA',
        'match.teamB',
        'match.tournament',
      ],
    });
  }

  async markSeen(id: string, seenAt: Date): Promise<void> {
    await this.repository.update({ id }, { seenAt });
  }
}
