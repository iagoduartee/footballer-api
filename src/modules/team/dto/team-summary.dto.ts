import { CoachSummaryDto } from './coach-summary.dto';

export class TeamSummaryDto {
  id: string;
  name: string;
  coach: CoachSummaryDto;
}
