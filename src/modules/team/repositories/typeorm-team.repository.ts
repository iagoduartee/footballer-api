import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Team } from '../entities/team.entity';
import { TeamRepository } from './team.repository';

@Injectable()
export class TypeOrmTeamRepository implements TeamRepository {
  private readonly repository: Repository<Team>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(Team);
  }

  async create(team: Team): Promise<Team> {
    return this.repository.save(team);
  }

  async findAll(): Promise<Team[]> {
    return this.repository.find({
      relations: ['owner', 'coach', 'coach.user'],
    });
  }

  async findById(id: string): Promise<Team | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['owner', 'coach', 'coach.user'],
    });
  }

  async findByCoachId(coachId: string): Promise<Team | null> {
    return this.repository.findOne({
      where: { coach: { id: coachId } },
      relations: ['owner', 'coach', 'coach.user'],
    });
  }
}
