import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { assertTournamentAllowsMatchScheduling } from '../../tournament/utils/tournament-lifecycle.util';
import { MatchDetailDto } from '../dto/match-detail.dto';
import { MatchStatus } from '../enums/match-status.enum';
import { mapMatchToDetailDto } from '../mappers/map-match-to-detail.mapper';
import { MatchRepository } from '../repositories/match.repository';

@Injectable()
export class CancelMatchAsOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly matchRepository: MatchRepository,
  ) {}

  async executeByUserId(
    userId: string,
    matchId: string,
  ): Promise<MatchDetailDto> {
    const organizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(userId);
    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }
    const match = await this.matchRepository.findById(matchId);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    if (match.tournament.organizer.id !== organizer.id) {
      throw new ForbiddenException(
        'You can only cancel matches from your own tournaments',
      );
    }
    assertTournamentAllowsMatchScheduling(match.tournament.status);
    if (match.status === MatchStatus.CANCELLED) {
      return mapMatchToDetailDto(match);
    }
    if (match.status === MatchStatus.FINISHED) {
      throw new BadRequestException('Finished matches cannot be cancelled');
    }
    if (match.status !== MatchStatus.CREATED) {
      throw new BadRequestException('Only scheduled matches can be cancelled');
    }
    match.status = MatchStatus.CANCELLED;
    const saved = await this.matchRepository.save(match);
    return mapMatchToDetailDto(saved);
  }
}
