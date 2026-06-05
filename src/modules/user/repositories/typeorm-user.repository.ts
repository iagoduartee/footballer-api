import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserDefaultRole } from '../enums/user-default-role.enum';
import { UserRepository } from './user.repository';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  private readonly repository: Repository<User>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(User);
  }

  async create(user: User): Promise<User> {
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
}