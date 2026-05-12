import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateCoachTeamInvitationDto {
  @IsUUID('4')
  playerProfileId: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  message?: string;
}
