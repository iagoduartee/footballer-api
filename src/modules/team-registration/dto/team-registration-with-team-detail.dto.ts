import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { RegistrationStatus } from '../enums/registration-status.enum';

export class TeamRegistrationWithTeamDetailDto {
  id: string;
  status: RegistrationStatus | null;
  team: TeamSummaryDto;
}
