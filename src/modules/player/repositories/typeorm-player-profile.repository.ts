import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { PlayerProfile } from '../entities/player-profile.entity';
import { PlayerProfileRepository } from './player-profile.repository';

@Injectable()
export class TypeOrmPlayerProfileRepository implements PlayerProfileRepository {
  private readonly repository: Repository<PlayerProfile>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(PlayerProfile);
  }

  async create(profile: PlayerProfile): Promise<PlayerProfile> {
    return this.repository.save(profile);
  }

  async findById(id: string): Promise<PlayerProfile | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByUserId(userId: string): Promise<PlayerProfile | null> {
    return this.repository.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });
  }

  async searchByUserNameContains(
    fragment: string,
    limit: number,
  ): Promise<PlayerProfile[]> {
    const escaped = escapeLikePattern(fragment);
    return this.repository
      .createQueryBuilder('profile')
      .innerJoinAndSelect('profile.user', 'user')
      .where("user.name ILIKE :pattern ESCAPE '!'", {
        pattern: `%${escaped}%`,
      })
      .orderBy('user.name', 'ASC')
      .take(limit)
      .getMany();
  }
}

/** Escapes `%`, `_`, and `!` for use in `LIKE` / `ILIKE` with `ESCAPE '!'` */
function escapeLikePattern(value: string): string {
  return value
    .replace(/!/g, '!!')
    .replace(/%/g, '!%')
    .replace(/_/g, '!_');
}
