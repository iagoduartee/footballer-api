import { IsEnum, IsOptional } from 'class-validator';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { ListAdminQueryDto } from './list-admin-query.dto';

export class ListAdminTournamentsQueryDto extends ListAdminQueryDto {
  @IsOptional()
  @IsEnum(TournamentStatus)
  status?: TournamentStatus;
}
