import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { TournamentDetailDto } from './dto/tournament-detail.dto';
import { TournamentService } from './tournament.service';

@Controller('tournaments')
export class TournamentController {
  constructor(private readonly tournamentService: TournamentService) {}

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TournamentDetailDto> {
    return this.tournamentService.findById(id);
  }
}
