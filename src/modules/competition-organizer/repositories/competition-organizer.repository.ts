import { CompetitionOrganizer } from '../entities/competition-organizer.entity';

export abstract class CompetitionOrganizerRepository {
  abstract create(
    organizer: CompetitionOrganizer,
  ): Promise<CompetitionOrganizer>;
  abstract findById(id: string): Promise<CompetitionOrganizer | null>;
  abstract findByOwnerUserId(userId: string): Promise<CompetitionOrganizer | null>;
}
