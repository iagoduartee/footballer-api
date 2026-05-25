import { CompetitionOrganizerDetailDto } from '../dto/competition-organizer-detail.dto';
import { CompetitionOrganizer } from '../entities/competition-organizer.entity';

export function mapCompetitionOrganizerToDetailDto(
  organizer: CompetitionOrganizer,
): CompetitionOrganizerDetailDto {
  const dto = new CompetitionOrganizerDetailDto();
  dto.id = organizer.id;
  dto.name = organizer.name;
  dto.ownerUserId = organizer.owner.id;
  return dto;
}
