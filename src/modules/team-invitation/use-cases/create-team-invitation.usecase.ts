import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { CreateTeamInvitationDto } from '../dto/create-team-invitation.dto';
import { TeamInvitationDetailDto } from '../dto/team-invitation-detail.dto';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';
import { TeamInvitation } from '../entities/team-invitation.entity';
import { mapTeamInvitationToDetailDto } from '../mappers/map-team-invitation-to-detail.mapper';
import { TeamInvitationRepository } from '../repositories/team-invitation.repository';

function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }

  const driverError = error.driverError as { code?: string } | undefined;
  return driverError?.code === '23505';
}

@Injectable()
export class CreateTeamInvitationUseCase {
  constructor(
    private readonly teamInvitationRepository: TeamInvitationRepository,
    private readonly teamRepository: TeamRepository,
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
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

    const activeMembership =
      await this.teamMembershipRepository.findActiveByPlayerId(input.playerId);

    if (activeMembership?.team.id === input.teamId) {
      throw new ConflictException(
        'Player is already an active member of this team',
      );
    }

    const existingInvitation =
      await this.teamInvitationRepository.findByTeamAndPlayer(
        input.teamId,
        input.playerId,
      );

    if (existingInvitation?.status === TeamInvitationStatus.PENDING) {
      throw new ConflictException(
        'A pending invitation already exists for this player',
      );
    }

    if (existingInvitation) {
      throw new ConflictException(
        'This player already has an invitation from this team',
      );
    }

    const invitation = new TeamInvitation();
    invitation.team = team;
    invitation.player = player;
    invitation.status = input.status ?? TeamInvitationStatus.PENDING;
    invitation.createdAt = new Date();
    invitation.respondedAt = null;
    invitation.message = input.message?.trim() ? input.message.trim() : null;

    try {
      const saved = await this.teamInvitationRepository.create(invitation);
      return mapTeamInvitationToDetailDto(saved);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          'This player already has an invitation from this team',
        );
      }

      throw error;
    }
  }
}
