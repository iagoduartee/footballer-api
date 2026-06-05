import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { RegistrationStatus } from '../enums/registration-status.enum';

export class CreateTeamRegistrationDto {
  @IsUUID('4')
  tournamentId: string;

  @IsUUID('4')
  teamId: string;

  @IsOptional()
  @IsEnum(RegistrationStatus)
  status?: RegistrationStatus;
}
