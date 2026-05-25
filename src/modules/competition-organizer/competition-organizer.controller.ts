import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { CompetitionOrganizerDetailDto } from './dto/competition-organizer-detail.dto';
import { CompetitionOrganizerService } from './competition-organizer.service';

@Controller('competition-organizers')
export class CompetitionOrganizerController {
  constructor(
    private readonly competitionOrganizerService: CompetitionOrganizerService,
  ) {}

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CompetitionOrganizerDetailDto> {
    return this.competitionOrganizerService.findById(id);
  }
}
