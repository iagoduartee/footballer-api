export class TeamMembershipDetailDto {
  id: string;
  teamId: string;
  playerId: string;
  joinedAt: Date | null;
  leftAt: Date | null;
}
