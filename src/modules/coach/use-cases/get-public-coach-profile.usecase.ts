import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { CoachPublicProfileDto } from '../dto/coach-public-profile.dto';
import { buildCoachProfileView } from '../mappers/build-coach-profile-view';
import { CoachProfileRepository } from '../repositories/coach-profile.repository';

@Injectable()
export class GetPublicCoachProfileUseCase {
  constructor(
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly teamRepository: TeamRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly matchRepository: MatchRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async execute(coachProfileId: string): Promise<CoachPublicProfileDto> {
    const coach = await this.coachProfileRepository.findById(coachProfileId);
    if (!coach) {
      throw new NotFoundException('Coach profile not found');
    }
    const view = await buildCoachProfileView(coach, {
      teamRepository: this.teamRepository,
      teamMembershipRepository: this.teamMembershipRepository,
      matchRepository: this.matchRepository,
      matchPlayerStatRepository: this.matchPlayerStatRepository,
    });
    const dto = new CoachPublicProfileDto();
    dto.coach = view.coach;
    dto.team = view.team;
    dto.roster = view.roster;
    dto.stats = view.stats;
    dto.matchHistory = view.matchHistory;
    return dto;
  }
}
