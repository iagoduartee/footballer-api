import { Injectable } from '@nestjs/common';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { AuthLinkedProfilesDto } from '../dto/auth-linked-profiles.dto';
import { mapToAuthLinkedProfilesDto } from '../mappers/map-to-auth-linked-profiles.mapper';

@Injectable()
export class GetUserLinkedProfilesUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
  ) {}

  async execute(userId: string): Promise<AuthLinkedProfilesDto> {
    const [player, coach, competitionOrganizer] = await Promise.all([
      this.playerProfileRepository.findByUserId(userId),
      this.coachProfileRepository.findByUserId(userId),
      this.competitionOrganizerRepository.findByOwnerUserId(userId),
    ]);
    return mapToAuthLinkedProfilesDto({
      player,
      coach,
      competitionOrganizer,
    });
  }
}
