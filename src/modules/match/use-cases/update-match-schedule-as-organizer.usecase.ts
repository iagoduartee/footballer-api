import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { assertTournamentAllowsMatchScheduling } from '../../tournament/utils/tournament-lifecycle.util';
import { UpdateMatchScheduleDto } from '../dto/update-match-schedule.dto';
import { MatchDetailDto } from '../dto/match-detail.dto';
import { MatchStatus } from '../enums/match-status.enum';
import { mapMatchToDetailDto } from '../mappers/map-match-to-detail.mapper';
import { MatchRepository } from '../repositories/match.repository';

@Injectable()
export class UpdateMatchScheduleAsOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly matchRepository: MatchRepository,
  ) {}

  async executeByUserId(
    userId: string,
    matchId: string,
    input: UpdateMatchScheduleDto,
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
        'You can only schedule matches for your own tournaments',
      );
    }
    assertTournamentAllowsMatchScheduling(match.tournament.status);
    if (match.status !== MatchStatus.CREATED) {
      throw new BadRequestException('Only created matches can be scheduled');
    }
    if (input.matchDate === undefined && input.location === undefined) {
      throw new BadRequestException('At least one scheduling field is required');
    }
    if (input.matchDate !== undefined) {
      match.matchDate = input.matchDate ? new Date(input.matchDate) : null;
    }
    if (input.location !== undefined) {
      match.location = input.location.trim() ? input.location.trim() : null;
    }
    const saved = await this.matchRepository.save(match);
    return mapMatchToDetailDto(saved);
  }
}
