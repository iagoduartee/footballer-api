import { CompetitionOrganizer } from '../entities/competition-organizer.entity';

export abstract class CompetitionOrganizerRepository {
  abstract findById(id: string): Promise<CompetitionOrganizer | null>;
}
