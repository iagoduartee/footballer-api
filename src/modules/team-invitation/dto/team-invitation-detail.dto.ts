import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';

export class TeamInvitationDetailDto {
  id: string;
  teamId: string;
  playerId: string;
  status: TeamInvitationStatus | null;
  createdAt: Date | null;
  respondedAt: Date | null;
  message: string | null;
}
