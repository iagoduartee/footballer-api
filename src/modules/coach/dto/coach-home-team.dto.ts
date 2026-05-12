import { CoachPendingInvitationDto } from './coach-pending-invitation.dto';

export class CoachHomeTeamDto {
  id: string;
  name: string;
  pendingInvites: CoachPendingInvitationDto[];
}
