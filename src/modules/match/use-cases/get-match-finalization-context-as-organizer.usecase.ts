import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { mapMatchEventToSummaryDto } from '../../match-event/mappers/map-match-event-to-summary.dto';
import { MatchEventRepository } from '../../match-event/repositories/match-event.repository';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { TeamMembership } from '../../team-membership/entities/team-membership.entity';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { MatchStatus } from '../enums/match-status.enum';
import { MatchFinalizationContextDto } from '../dto/match-finalization-context.dto';
import { mapMatchToFinalizationContextDto } from '../mappers/map-match-to-finalization-context.mapper';
import { MatchRepository } from '../repositories/match.repository';

@Injectable()
export class GetMatchFinalizationContextAsOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly matchRepository: MatchRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly matchEventRepository: MatchEventRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async executeByUserId(
    userId: string,
    matchId: string,
  ): Promise<MatchFinalizationContextDto> {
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
        'You can only access finalization context for your own tournaments',
      );
    }
    const teamAMemberships = await this.teamMembershipRepository.findAllByTeamId(
      match.teamA.id,
    );
    const teamBMemberships = await this.teamMembershipRepository.findAllByTeamId(
      match.teamB.id,
    );
    const context = mapMatchToFinalizationContextDto(
      match,
      this.filterActiveMemberships(teamAMemberships),
      this.filterActiveMemberships(teamBMemberships),
    );
    if (match.status === MatchStatus.FINISHED) {
      const [events, persistedStats] = await Promise.all([
        this.matchEventRepository.findByMatchId(matchId),
        this.matchPlayerStatRepository.findByMatchId(matchId),
      ]);
      context.events = events.map(mapMatchEventToSummaryDto);
      context.playerStats = persistedStats.map((stat) => ({
        playerId: stat.player.id,
        didPlay: stat.didPlay,
        goals: stat.goals,
        assists: stat.assists,
        yellowCards: stat.yellowCards,
        redCards: stat.redCards,
        isMvp: stat.isMvp,
      }));
      return context;
    }
    context.events = [];
    context.playerStats = null;
    return context;
  }

  private filterActiveMemberships(
    memberships: TeamMembership[],
  ): TeamMembership[] {
    return memberships.filter((membership) => membership.leftAt === null);
  }
}
