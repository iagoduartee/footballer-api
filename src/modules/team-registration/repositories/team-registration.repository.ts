import { RegistrationStatus } from '../enums/registration-status.enum';
import { TeamRegistration } from '../entities/team-registration.entity';

export abstract class TeamRegistrationRepository {
  abstract create(registration: TeamRegistration): Promise<TeamRegistration>;
  abstract findById(id: string): Promise<TeamRegistration | null>;
  abstract save(registration: TeamRegistration): Promise<TeamRegistration>;
  abstract findByTournamentId(
    tournamentId: string,
    status?: RegistrationStatus,
  ): Promise<TeamRegistration[]>;
  abstract findByTeamId(
    teamId: string,
    status?: RegistrationStatus,
  ): Promise<TeamRegistration[]>;
  abstract findByTeamIdAndTournamentId(
    teamId: string,
    tournamentId: string,
  ): Promise<TeamRegistration | null>;
  abstract countByTournamentIdsAndStatus(
    tournamentIds: string[],
    status: RegistrationStatus,
  ): Promise<Map<string, number>>;
}
