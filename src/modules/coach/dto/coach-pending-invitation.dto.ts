import { TeamInvitationStatus } from '../../team-invitation/enums/team-invitation-status.enum';

export class CoachPendingInvitationDto {
  id: string;
  playerId: string;
  /** Display name from the invited player's user record. */
  playerName: string;
  /** Preferred position from the invited player's profile. */
  position: string | null;
  status: TeamInvitationStatus | null;
  createdAt: Date | null;
  respondedAt: Date | null;
  message: string | null;
}
