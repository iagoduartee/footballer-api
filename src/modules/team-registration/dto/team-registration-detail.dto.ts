import { RegistrationStatus } from '../enums/registration-status.enum';

export class TeamRegistrationDetailDto {
  id: string;
  tournamentId: string;
  teamId: string;
  status: RegistrationStatus | null;
}
