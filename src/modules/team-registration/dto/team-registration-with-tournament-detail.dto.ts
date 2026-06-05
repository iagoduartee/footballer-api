import { TournamentDetailDto } from '../../tournament/dto/tournament-detail.dto';
import { RegistrationStatus } from '../enums/registration-status.enum';

export class TeamRegistrationWithTournamentDetailDto {
  id: string;
  status: RegistrationStatus | null;
  tournament: TournamentDetailDto;
}
