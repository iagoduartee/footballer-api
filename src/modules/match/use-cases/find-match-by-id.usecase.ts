import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchDetailDto } from '../dto/match-detail.dto';
import { mapMatchToDetailDto } from '../mappers/map-match-to-detail.mapper';
import { MatchRepository } from '../repositories/match.repository';

@Injectable()
export class FindMatchByIdUseCase {
  constructor(private readonly matchRepository: MatchRepository) {}

  async execute(id: string): Promise<MatchDetailDto> {
    const match = await this.matchRepository.findById(id);

    if (!match) {
      throw new NotFoundException('Match not found');
    }

    return mapMatchToDetailDto(match);
  }
}
