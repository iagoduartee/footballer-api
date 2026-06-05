import { IsString } from 'class-validator';

export class CreateCompetitionOrganizerDto {
  @IsString()
  name: string;
}
