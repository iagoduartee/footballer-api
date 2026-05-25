import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { CompetitionOrganizer } from '../entities/competition-organizer.entity';
import { CompetitionOrganizerRepository } from './competition-organizer.repository';

@Injectable()
export class TypeOrmCompetitionOrganizerRepository
  implements CompetitionOrganizerRepository
{
  private readonly repository: Repository<CompetitionOrganizer>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(CompetitionOrganizer);
  }

  async findById(id: string): Promise<CompetitionOrganizer | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['owner'],
    });
  }
}
