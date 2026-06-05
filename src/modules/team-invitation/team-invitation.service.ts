import { Injectable } from '@nestjs/common';
import { CreateTeamInvitationDto } from './dto/create-team-invitation.dto';
import { TeamInvitationDetailDto } from './dto/team-invitation-detail.dto';
import { TeamInvitationWithTeamPlayerDetailDto } from './dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitationStatus } from './enums/team-invitation-status.enum';
import { AcceptTeamInvitationUseCase } from './use-cases/accept-team-invitation.usecase';
import { DeclineTeamInvitationUseCase } from './use-cases/decline-team-invitation.usecase';
import { CreateTeamInvitationUseCase } from './use-cases/create-team-invitation.usecase';
import { GetMyTeamInvitationsUseCase } from './use-cases/get-my-team-invitations.usecase';

@Injectable()
export class TeamInvitationService {
  constructor(
    private readonly createTeamInvitationUseCase: CreateTeamInvitationUseCase,
    private readonly getMyTeamInvitationsUseCase: GetMyTeamInvitationsUseCase,
    private readonly acceptTeamInvitationUseCase: AcceptTeamInvitationUseCase,
    private readonly declineTeamInvitationUseCase: DeclineTeamInvitationUseCase,
  ) {}

  async createTeamInvitation(
    input: CreateTeamInvitationDto,
  ): Promise<TeamInvitationDetailDto> {
    return this.createTeamInvitationUseCase.execute(input);
  }

  async getMyInvitations(
    playerProfileId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    return this.getMyTeamInvitationsUseCase.execute(playerProfileId, status);
  }

  async getMyInvitationsByUserId(
    userId: string,
    status?: TeamInvitationStatus,
  ): Promise<TeamInvitationWithTeamPlayerDetailDto[]> {
    return this.getMyTeamInvitationsUseCase.executeByUserId(userId, status);
  }

  async acceptTeamInvitation(
    invitationId: string,
    playerProfileId: string,
  ): Promise<TeamInvitationDetailDto> {
    return this.acceptTeamInvitationUseCase.execute(
      invitationId,
      playerProfileId,
    );
  }

  async acceptTeamInvitationByUserId(
    invitationId: string,
    userId: string,
  ): Promise<TeamInvitationDetailDto> {
    return this.acceptTeamInvitationUseCase.executeByUserId(
      invitationId,
      userId,
    );
  }

  async declineTeamInvitation(
    invitationId: string,
    playerProfileId: string,
  ): Promise<TeamInvitationDetailDto> {
    return this.declineTeamInvitationUseCase.execute(
      invitationId,
      playerProfileId,
    );
  }

  async declineTeamInvitationByUserId(
    invitationId: string,
    userId: string,
  ): Promise<TeamInvitationDetailDto> {
    return this.declineTeamInvitationUseCase.executeByUserId(
      invitationId,
      userId,
    );
  }
}
