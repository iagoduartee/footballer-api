import { CoachSummaryDto } from '../dto/coach-summary.dto';
import { TeamSummaryDto } from '../dto/team-summary.dto';
import { Team } from '../entities/team.entity';

export function mapTeamToSummaryDto(team: Team): TeamSummaryDto {
  const dto = new TeamSummaryDto();
  dto.id = team.id;
  dto.name = team.name;
  const coachSummary = new CoachSummaryDto();
  coachSummary.id = team.coach.id;
  coachSummary.name = team.coach.user.name;
  dto.coach = coachSummary;
  return dto;
}
