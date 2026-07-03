import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { escapeLikePattern } from '../../../common/database/escape-like-pattern';
import { User } from '../entities/user.entity';
import { UserDefaultRole } from '../enums/user-default-role.enum';
import {
  PaginatedUsersResult,
  UserListRow,
  UserRepository,
} from './user.repository';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  private readonly repository: Repository<User>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(User);
  }

  async create(user: User): Promise<User> {
    return this.repository.save(user);
  }

  async save(user: User): Promise<User> {
    return this.repository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.repository.findOne({ where: { username } });
  }

  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  async setDefaultRoleIfMissing(
    id: string,
    defaultRole: UserDefaultRole,
  ): Promise<User | null> {
    await this.repository
      .createQueryBuilder()
      .update(User)
      .set({ defaultRole })
      .where('id = :id', { id })
      .andWhere('default_role IS NULL')
      .execute();
    return this.findById(id);
  }

  async setDefaultRole(
    id: string,
    defaultRole: UserDefaultRole,
  ): Promise<User | null> {
    await this.repository
      .createQueryBuilder()
      .update(User)
      .set({ defaultRole })
      .where('id = :id', { id })
      .execute();
    return this.findById(id);
  }

  async countAll(): Promise<number> {
    return this.repository.count();
  }

  async listPaginated(
    page: number,
    limit: number,
    query?: string,
  ): Promise<PaginatedUsersResult> {
    const qb = this.repository
      .createQueryBuilder('user')
      .select('user.id', 'id')
      .addSelect('user.name', 'name')
      .addSelect('user.email', 'email')
      .addSelect('user.username', 'username')
      .addSelect('user.default_role', 'defaultRole')
      .addSelect('user.is_banned', 'isBanned')
      .addSelect('user.created_at', 'createdAt');

    if (query?.trim()) {
      const escaped = escapeLikePattern(query.trim());
      const pattern = `%${escaped}%`;
      qb.andWhere(
        "(user.name ILIKE :pattern ESCAPE '!' OR user.email ILIKE :pattern ESCAPE '!' OR user.username ILIKE :pattern ESCAPE '!')",
        { pattern },
      );
    }

    const total = await qb.getCount();
    const items = await qb
      .orderBy('user.created_at', 'DESC', 'NULLS LAST')
      .addOrderBy('user.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getRawMany<UserListRow>();

    return { items, total };
  }
}