import { Injectable } from '@nestjs/common';
import { CompetitionOrganizerDetailDto } from './dto/competition-organizer-detail.dto';
import { FindCompetitionOrganizerByIdUseCase } from './use-cases/find-competition-organizer-by-id.usecase';

@Injectable()
export class CompetitionOrganizerService {
  constructor(
    private readonly findCompetitionOrganizerByIdUseCase: FindCompetitionOrganizerByIdUseCase,
  ) {}

  async findById(id: string): Promise<CompetitionOrganizerDetailDto> {
    return this.findCompetitionOrganizerByIdUseCase.execute(id);
  }
}
