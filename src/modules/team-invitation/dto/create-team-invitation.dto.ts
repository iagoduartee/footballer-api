import { IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';

export class CreateTeamInvitationDto {
  @IsUUID('4')
  teamId: string;

  @IsUUID('4')
  playerId: string;

  @IsOptional()
  @IsEnum(TeamInvitationStatus)
  status?: TeamInvitationStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  message?: string;
}
