import { Injectable, NotFoundException } from '@nestjs/common';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { CreateTeamInvitationDto } from '../dto/create-team-invitation.dto';
import { TeamInvitationDetailDto } from '../dto/team-invitation-detail.dto';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';
import { TeamInvitation } from '../entities/team-invitation.entity';
import { mapTeamInvitationToDetailDto } from '../mappers/map-team-invitation-to-detail.mapper';
import { TeamInvitationRepository } from '../repositories/team-invitation.repository';

@Injectable()
export class CreateTeamInvitationUseCase {
  constructor(
    private readonly teamInvitationRepository: TeamInvitationRepository,
    private readonly teamRepository: TeamRepository,
    private readonly playerProfileRepository: PlayerProfileRepository,
  ) {}

  async execute(input: CreateTeamInvitationDto): Promise<TeamInvitationDetailDto> {
    const team = await this.teamRepository.findById(input.teamId);

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const player = await this.playerProfileRepository.findById(input.playerId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    const invitation = new TeamInvitation();
    invitation.team = team;
    invitation.player = player;
    invitation.status = input.status ?? TeamInvitationStatus.PENDING;
    invitation.createdAt = new Date();
    invitation.respondedAt = null;
    invitation.message = input.message?.trim() ? input.message.trim() : null;

    const saved = await this.teamInvitationRepository.create(invitation);

    return mapTeamInvitationToDetailDto(saved);
  }
}
