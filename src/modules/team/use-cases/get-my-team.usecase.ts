import { Injectable, NotFoundException } from '@nestjs/common';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { TeamDetailWithPlayersDto } from '../dto/team-detail-with-players.dto';
import { mapTeamDetailWithPlayersDto } from '../mappers/map-team-detail-with-players.mapper';

@Injectable()
export class GetMyTeamUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
  ) {}

  async execute(playerProfileId: string): Promise<TeamDetailWithPlayersDto> {
    const player = await this.playerProfileRepository.findById(playerProfileId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    return this.getTeamForPlayer(player);
  }

  async executeByUserId(userId: string): Promise<TeamDetailWithPlayersDto> {
    const player = await this.playerProfileRepository.findByUserId(userId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    return this.getTeamForPlayer(player);
  }

  private async getTeamForPlayer(
    player: PlayerProfile,
  ): Promise<TeamDetailWithPlayersDto> {
    const membership = await this.teamMembershipRepository.findActiveByPlayerId(
      player.id,
    );

    if (!membership) {
      throw new NotFoundException('No active team membership');
    }

    const members = await this.teamMembershipRepository.findAllByTeamId(
      membership.team.id,
    );

    return mapTeamDetailWithPlayersDto(membership.team, members);
  }
}
