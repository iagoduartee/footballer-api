import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { CoachProfile } from '../entities/coach-profile.entity';
import { CoachProfileRepository } from './coach-profile.repository';

@Injectable()
export class TypeOrmCoachProfileRepository implements CoachProfileRepository {
  private readonly repository: Repository<CoachProfile>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(CoachProfile);
  }

  async create(profile: CoachProfile): Promise<CoachProfile> {
    return this.repository.save(profile);
  }

  async findById(id: string): Promise<CoachProfile | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByUserId(userId: string): Promise<CoachProfile | null> {
    return this.repository.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });
  }
}
