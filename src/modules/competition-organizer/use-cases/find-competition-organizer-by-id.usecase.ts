import { Injectable, NotFoundException } from '@nestjs/common';
import { CompetitionOrganizerDetailDto } from '../dto/competition-organizer-detail.dto';
import { mapCompetitionOrganizerToDetailDto } from '../mappers/map-competition-organizer-to-detail.mapper';
import { CompetitionOrganizerRepository } from '../repositories/competition-organizer.repository';

@Injectable()
export class FindCompetitionOrganizerByIdUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
  ) {}

  async execute(id: string): Promise<CompetitionOrganizerDetailDto> {
    const organizer = await this.competitionOrganizerRepository.findById(id);

    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }

    return mapCompetitionOrganizerToDetailDto(organizer);
  }
}
