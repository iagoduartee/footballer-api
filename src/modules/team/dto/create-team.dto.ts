import { IsString, IsUUID } from 'class-validator';

export class CreateTeamDto {
  @IsString()
  name: string;

  @IsUUID('4')
  coachId: string;

  @IsUUID('4')
  ownerUserId: string;
}
