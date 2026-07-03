import { CoachSummaryDto } from './coach-summary.dto';

export class TeamSummaryDto {
  id: string;
  name: string;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  coach: CoachSummaryDto;
}
