import { Injectable, NotFoundException } from '@nestjs/common';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { TeamInvitationWithTeamPlayerDetailDto } from '../dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';
import { FindTeamInvitationsByPlayerAndStatusUseCase } from './find-team-invitations-by-player-and-status.usecase';

@Injectable()
export class GetMyTeamInvitationsUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly findTeamInvitationsByPlayerAndStatusUseCase: FindTeamInvitationsByPlayerAndStatusUseCase,
  ) {}

  async execute(
    playerProfileId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    const player = await this.playerProfileRepository.findById(playerProfileId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    return this.findTeamInvitationsByPlayerAndStatusUseCase.execute(
      player.id,
      status,
    );
  }
}
