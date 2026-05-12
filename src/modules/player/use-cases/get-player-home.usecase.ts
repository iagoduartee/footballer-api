import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamInvitationStatus } from '../../team-invitation/enums/team-invitation-status.enum';
import { mapTeamInvitationToWithTeamPlayerDetailDto } from '../../team-invitation/mappers/map-team-invitation-to-with-team-player-detail.mapper';
import { TeamInvitationRepository } from '../../team-invitation/repositories/team-invitation.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { TeamDetailWithPlayersDto } from '../../team/dto/team-detail-with-players.dto';
import { mapTeamDetailWithPlayersDto } from '../../team/mappers/map-team-detail-with-players.mapper';
import { PlayerHomeDto } from '../dto/player-home.dto';
import { mapPlayerProfileToDetailDto } from '../mappers/map-player-profile-detail.mapper';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';

@Injectable()
export class GetPlayerHomeUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly teamInvitationRepository: TeamInvitationRepository,
  ) {}

  async execute(playerProfileId: string): Promise<PlayerHomeDto> {
    const player = await this.playerProfileRepository.findById(playerProfileId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    const activeMembership =
      await this.teamMembershipRepository.findActiveByPlayerId(player.id);

    let team: TeamDetailWithPlayersDto | null = null;

    if (activeMembership) {
      const members = await this.teamMembershipRepository.findAllByTeamId(
        activeMembership.team.id,
      );
      team = mapTeamDetailWithPlayersDto(activeMembership.team, members);
    }

    const pendingInvitations =
      await this.teamInvitationRepository.findByPlayerAndStatus(
        player.id,
        TeamInvitationStatus.PENDING,
      );

    const dto = new PlayerHomeDto();
    dto.player = mapPlayerProfileToDetailDto(player);
    dto.team = team;
    dto.pendingInvites = pendingInvitations.map((invitation) =>
      mapTeamInvitationToWithTeamPlayerDetailDto(invitation),
    );

    return dto;
  }
}
