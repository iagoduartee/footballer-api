import { TeamTitle } from '../entities/team-title.entity';

export abstract class TeamTitleRepository {
  abstract create(title: TeamTitle): Promise<TeamTitle>;
  abstract findByTournamentId(tournamentId: string): Promise<TeamTitle | null>;
}
