import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { MatchDetailDto } from './dto/match-detail.dto';
import { MatchService } from './match.service';

@Controller('matches')
export class MatchController {
  constructor(private readonly matchService: MatchService) {}

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<MatchDetailDto> {
    return this.matchService.findById(id);
  }
}
